import {getApps, initializeApp} from '@firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from '@firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'] as const;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

// Keep OAuth access token strictly in memory — never persist in localStorage or sessionStorage
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export class DriveApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'DriveApiError';
    this.status = status;
  }
}

export function initDriveAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void,
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function googleSignIn(): Promise<{user: User; accessToken: string}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Drive permission token. Please try again.');
    }
    cachedAccessToken = credential.accessToken;
    return {user: result.user, accessToken: cachedAccessToken};
  } finally {
    isSigningIn = false;
  }
}

export function getCachedAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearCachedAccessToken(): void {
  cachedAccessToken = null;
}

export async function logoutDrive(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}

export interface UploadedDriveFile {
  id: string;
  name: string;
  webViewLink?: string;
  mimeType?: string;
}

/**
 * Uploads the HTML report via Drive v3 multipart API and converts it directly into a Google Doc.
 */
export async function uploadReportToGoogleDrive(params: {
  title: string;
  htmlContent: string;
  accessToken: string;
}): Promise<UploadedDriveFile> {
  const boundary = `surakshavoice_report_${Date.now()}`;
  const metadata = JSON.stringify({
    name: params.title,
    mimeType: 'application/vnd.google-apps.document',
    description: 'SurakshaVoice Final Project Report (SIP 2026 · MITS Gwalior IoT Department)',
  });

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    '',
    params.htmlContent,
    `--${boundary}--`,
  ].join('\r\n');

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,mimeType',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    },
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (res.status === 401 || res.status === 403) {
      cachedAccessToken = null;
    }
    throw new DriveApiError(
      res.status,
      errText || `Google Drive upload failed with HTTP ${res.status}`,
    );
  }

  return (await res.json()) as UploadedDriveFile;
}
