import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as crypto from 'crypto';

admin.initializeApp();

const db = admin.firestore();
const MAX_ADMINS = 3;

// Secret set via: firebase functions:secrets:set ADMIN_ACCESS_CODE
const adminAccessCodeSecret = defineSecret('ADMIN_ACCESS_CODE');

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy same-length buffer to avoid timing leak on length
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Callable Cloud Function: verifyAndRegisterAdmin
 * Server-side verification for Yogya Staff Portal onboarding.
 * Enforces ALL conditions atomically:
 * 1. Authenticated user with verified email
 * 2. Submitted accessCode matches ADMIN_ACCESS_CODE secret
 * 3. Lowercased email is present in Firestore doc config/admins { allowedEmails: string[] }
 * 4. Total admin count < MAX_ADMINS (3)
 */
export const verifyAndRegisterAdmin = onCall(
  {
    region: 'us-central1',
    secrets: [adminAccessCodeSecret],
    enforceAppCheck: false,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication is required.');
    }

    const uid = request.auth.uid;
    const email = (request.auth.token.email || '').trim().toLowerCase();
    const emailVerified = request.auth.token.email_verified === true;

    if (!email) {
      throw new HttpsError('failed-precondition', 'A valid account email is required.');
    }

    if (!emailVerified) {
      throw new HttpsError(
        'failed-precondition',
        'Please verify your email address before completing admin registration.'
      );
    }

    const rawCode = typeof request.data?.accessCode === 'string' ? request.data.accessCode.trim() : '';
    const fullName =
      typeof request.data?.fullName === 'string' && request.data.fullName.trim().length >= 2
        ? request.data.fullName.trim().slice(0, 100)
        : request.auth.token.name || 'Yogya Staff';

    if (!rawCode) {
      throw new HttpsError('invalid-argument', 'Admin access code is required.');
    }

    const expectedSecret = (adminAccessCodeSecret.value() || '').trim();
    if (!expectedSecret) {
      throw new HttpsError(
        'internal',
        'Server access code secret is not configured. Please contact the project owner.'
      );
    }

    if (!constantTimeEquals(rawCode, expectedSecret)) {
      throw new HttpsError('permission-denied', 'Invalid Admin Access Code.');
    }

    const configRef = db.collection('config').doc('admins');
    const adminsCol = db.collection('admins');
    const adminDocRef = adminsCol.doc(uid);

    await db.runTransaction(async (tx) => {
      const configSnap = await tx.get(configRef);
      if (!configSnap.exists) {
        throw new HttpsError(
          'failed-precondition',
          'Admin allowlist configuration (config/admins) has not been set up.'
        );
      }

      const configData = configSnap.data() as { allowedEmails?: unknown };
      const allowedEmails = Array.isArray(configData?.allowedEmails)
        ? configData.allowedEmails
            .filter((item): item is string => typeof item === 'string')
            .map((item) => item.trim().toLowerCase())
        : [];

      if (!allowedEmails.includes(email)) {
        throw new HttpsError(
          'permission-denied',
          'Your email is not on the authorized staff allowlist.'
        );
      }

      const existingAdminSnap = await tx.get(adminDocRef);
      if (!existingAdminSnap.exists) {
        const allAdminsSnap = await tx.get(adminsCol);
        if (allAdminsSnap.size >= MAX_ADMINS) {
          throw new HttpsError(
            'resource-exhausted',
            `Maximum limit of ${MAX_ADMINS} admins has already been reached.`
          );
        }

        tx.set(adminDocRef, {
          uid,
          email,
          name: fullName,
          role: 'admin',
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          createdBy: 'verifyAndRegisterAdmin',
        });

        const logRef = db.collection('activityLogs').doc();
        tx.set(logRef, {
          adminUid: uid,
          adminEmail: email,
          action: 'admin_added',
          scholarshipId: uid,
          scholarshipName: `Admin Access Granted: ${email}`,
          changedFields: {
            admin: { old: false, new: true },
          },
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    });

    // Grant custom claim { admin: true } via Admin SDK
    const userRecord = await admin.auth().getUser(uid);
    const existingClaims = userRecord.customClaims || {};
    await admin.auth().setCustomUserClaims(uid, {
      ...existingClaims,
      admin: true,
    });

    return {
      success: true,
      uid,
      email,
    };
  }
);

/**
 * Callable Cloud Function: removeAdmin
 * Allows an existing admin to revoke admin access from another admin,
 * strictly enforcing that at least 1 admin always remains.
 */
export const removeAdmin = onCall(
  {
    region: 'us-central1',
  },
  async (request) => {
    if (!request.auth || request.auth.token.admin !== true) {
      throw new HttpsError('permission-denied', 'Admin privileges required.');
    }

    const callerUid = request.auth.uid;
    const callerEmail = (request.auth.token.email || '').trim().toLowerCase();
    const targetUid = typeof request.data?.targetUid === 'string' ? request.data.targetUid.trim() : '';

    if (!targetUid) {
      throw new HttpsError('invalid-argument', 'targetUid is required.');
    }

    const adminsCol = db.collection('admins');
    const callerDocRef = adminsCol.doc(callerUid);
    const targetDocRef = adminsCol.doc(targetUid);
    let removedEmail = targetUid;

    await db.runTransaction(async (tx) => {
      const callerSnap = await tx.get(callerDocRef);
      if (!callerSnap.exists) {
        throw new HttpsError('permission-denied', 'Caller is not an active admin.');
      }

      const allAdminsSnap = await tx.get(adminsCol);
      if (allAdminsSnap.size <= 1) {
        throw new HttpsError(
          'failed-precondition',
          'At least 1 active admin must always remain.'
        );
      }

      const targetSnap = await tx.get(targetDocRef);
      if (!targetSnap.exists) {
        throw new HttpsError('not-found', 'Target admin record does not exist.');
      }

      const targetData = targetSnap.data() as { email?: string };
      removedEmail = targetData?.email || targetUid;

      tx.delete(targetDocRef);

      const logRef = db.collection('activityLogs').doc();
      tx.set(logRef, {
        adminUid: callerUid,
        adminEmail: callerEmail,
        action: 'admin_removed',
        scholarshipId: targetUid,
        scholarshipName: `Admin Removed: ${removedEmail}`,
        changedFields: {
          admin: { old: true, new: false },
        },
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    // Revoke custom claim & refresh tokens immediately
    try {
      const targetUser = await admin.auth().getUser(targetUid);
      const claims = { ...(targetUser.customClaims || {}) };
      delete claims.admin;
      await admin.auth().setCustomUserClaims(targetUid, claims);
      await admin.auth().revokeRefreshTokens(targetUid);
    } catch (authErr) {
      console.warn('Could not revoke auth claims for removed admin:', authErr);
    }

    return {
      success: true,
      removedUid: targetUid,
    };
  }
);
