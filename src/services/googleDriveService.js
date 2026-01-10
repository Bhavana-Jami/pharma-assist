/**
 * Google Drive Upload Service
 * Handles OAuth authentication and file uploads to Google Drive
 */

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || '';
const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'];
const SCOPES = 'https://www.googleapis.com/auth/drive.file';

let gapiLoaded = false;
let gisLoaded = false;

/**
 * Load Google API scripts
 */
export const loadGoogleAPI = () => {
  return new Promise((resolve, reject) => {
    if (gapiLoaded && gisLoaded) {
      resolve();
      return;
    }

    // Load gapi
    if (!window.gapi) {
      const gapiScript = document.createElement('script');
      gapiScript.src = 'https://apis.google.com/js/api.js';
      gapiScript.onload = () => {
        window.gapi.load('client', () => {
          gapiLoaded = true;
          if (gisLoaded) resolve();
        });
      };
      gapiScript.onerror = reject;
      document.head.appendChild(gapiScript);
    } else {
      gapiLoaded = true;
    }

    // Load gis
    if (!window.google) {
      const gisScript = document.createElement('script');
      gisScript.src = 'https://accounts.google.com/gsi/client';
      gisScript.onload = () => {
        gisLoaded = true;
        if (gapiLoaded) resolve();
      };
      gisScript.onerror = reject;
      document.head.appendChild(gisScript);
    } else {
      gisLoaded = true;
    }

    if (gapiLoaded && gisLoaded) resolve();
  });
};

/**
 * Initialize Google API client
 */
export const initializeGoogleAPI = async () => {
  try {
    await loadGoogleAPI();
    
    if (!CLIENT_ID || !API_KEY) {
      throw new Error('Google API credentials not configured. Please set VITE_GOOGLE_CLIENT_ID and VITE_GOOGLE_API_KEY in your .env file');
    }

    await window.gapi.client.init({
      apiKey: API_KEY,
      clientId: CLIENT_ID,
      discoveryDocs: DISCOVERY_DOCS,
      scope: SCOPES,
    });

    return true;
  } catch (error) {
    console.error('Error initializing Google API:', error);
    throw error;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return window.gapi?.client?.getToken() !== null;
};

/**
 * Authenticate user with Google
 */
export const authenticate = async () => {
  try {
    await initializeGoogleAPI();

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: () => {
        // Token is automatically stored by gapi
      },
    });

    return new Promise((resolve, reject) => {
      if (isAuthenticated()) {
        resolve(window.gapi.client.getToken());
        return;
      }

      tokenClient.requestAccessToken({ prompt: 'consent' });
      
      // Wait for token
      const checkToken = setInterval(() => {
        if (isAuthenticated()) {
          clearInterval(checkToken);
          resolve(window.gapi.client.getToken());
        }
      }, 100);

      setTimeout(() => {
        clearInterval(checkToken);
        if (!isAuthenticated()) {
          reject(new Error('Authentication timeout'));
        }
      }, 10000);
    });
  } catch (error) {
    console.error('Authentication error:', error);
    throw error;
  }
};

/**
 * Upload file to Google Drive
 * @param {File} file - The file to upload
 * @param {string} folderName - Optional folder name (default: 'PharmaAssist')
 * @returns {Promise<Object>} - Upload result with file ID and webViewLink
 */
export const uploadFileToDrive = async (file, folderName = 'PharmaAssist') => {
  try {
    // Ensure authenticated
    if (!isAuthenticated()) {
      await authenticate();
    }

    // Create or get folder
    const folderId = await getOrCreateFolder(folderName);

    // Create file metadata
    const metadata = {
      name: file.name,
      parents: [folderId],
    };

    // Create form data for multipart upload
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', file);

    // Upload file
    const response = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${window.gapi.client.getToken().access_token}`,
        },
        body: form,
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Upload failed');
    }

    const result = await response.json();

    // Get web view link
    const fileResponse = await window.gapi.client.drive.files.get({
      fileId: result.id,
      fields: 'id, name, webViewLink, createdTime, size',
    });

    return {
      id: result.id,
      name: file.name,
      webViewLink: fileResponse.result.webViewLink,
      createdTime: fileResponse.result.createdTime,
      size: fileResponse.result.size,
      success: true,
    };
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};

/**
 * Get or create a folder in Google Drive
 * @param {string} folderName - Name of the folder
 * @returns {Promise<string>} - Folder ID
 */
const getOrCreateFolder = async (folderName) => {
  try {
    // Search for existing folder
    const response = await window.gapi.client.drive.files.list({
      q: `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name)',
      spaces: 'drive',
    });

    if (response.result.files && response.result.files.length > 0) {
      return response.result.files[0].id;
    }

    // Create folder if it doesn't exist
    const folderResponse = await window.gapi.client.drive.files.create({
      resource: {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
      },
      fields: 'id',
    });

    return folderResponse.result.id;
  } catch (error) {
    console.error('Folder creation error:', error);
    throw error;
  }
};

/**
 * Sign out from Google
 */
export const signOut = () => {
  if (window.gapi?.client?.getToken()) {
    const token = window.gapi.client.getToken();
    if (token !== null) {
      window.google.accounts.oauth2.revoke(token.access_token);
      window.gapi.client.setToken('');
    }
  }
};

/**
 * Get list of uploaded files
 * @param {string} folderName - Folder name to list files from
 * @returns {Promise<Array>} - List of files
 */
export const listFiles = async (folderName = 'PharmaAssist') => {
  try {
    if (!isAuthenticated()) {
      await authenticate();
    }

    const folderId = await getOrCreateFolder(folderName);

    const response = await window.gapi.client.drive.files.list({
      q: `'${folderId}' in parents and trashed=false`,
      fields: 'files(id, name, webViewLink, createdTime, size, mimeType)',
      orderBy: 'createdTime desc',
      pageSize: 50,
    });

    return response.result.files || [];
  } catch (error) {
    console.error('List files error:', error);
    throw error;
  }
};
