# Google Drive API Setup Guide

This guide will help you set up Google Drive API integration for file uploads in the Pharma Assist application.

## Prerequisites

- A Google Cloud Platform (GCP) account
- A GCP project

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown and select "New Project"
3. Enter a project name (e.g., "Pharma Assist")
4. Click "Create"

## Step 2: Enable Google Drive API

1. In your GCP project, go to "APIs & Services" > "Library"
2. Search for "Google Drive API"
3. Click on it and press "Enable"

## Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - Choose "External" (unless you have a Google Workspace)
   - Fill in the required fields:
     - App name: "Pharma Assist"
     - User support email: Your email
     - Developer contact: Your email
   - Click "Save and Continue"
   - Add scopes: `https://www.googleapis.com/auth/drive.file`
   - Click "Save and Continue"
   - Add test users (your email) if needed
   - Click "Save and Continue"

4. Create OAuth Client ID:
   - Application type: "Web application"
   - Name: "Pharma Assist Web Client"
   - Authorized JavaScript origins:
     - `http://localhost:5173` (for Vite dev server)
     - `http://localhost:3000` (if using different port)
     - Your production domain (when deploying)
   - Authorized redirect URIs:
     - `http://localhost:5173` (for Vite dev server)
     - `http://localhost:3000` (if using different port)
     - Your production domain (when deploying)
   - Click "Create"

5. Copy the **Client ID** and **API Key** (you can find the API Key in "Credentials" > "API Keys")

## Step 4: Configure Environment Variables

1. Create or update your `.env` file in the project root:

```env
VITE_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
VITE_GOOGLE_API_KEY=your-api-key-here
```

2. Replace the placeholders with your actual credentials from Step 3

## Step 5: Test the Integration

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Log in as an admin user
3. Click "Upload File" in the Admin Dashboard
4. You should be prompted to authenticate with Google
5. After authentication, you can upload files to Google Drive

## Troubleshooting

### "Google API credentials not configured"
- Make sure your `.env` file is in the project root
- Verify the variable names start with `VITE_`
- Restart your dev server after adding environment variables

### "Authentication failed"
- Check that your OAuth consent screen is properly configured
- Verify your email is added as a test user (if in testing mode)
- Check browser console for detailed error messages

### "CORS error" or "Origin not allowed"
- Make sure your current URL is added to "Authorized JavaScript origins" in GCP
- The URL must match exactly (including http/https and port)

### Files not appearing in Google Drive
- Check that the "PharmaAssist" folder was created in your Drive
- Verify you granted the necessary permissions during authentication
- Check browser console for any error messages

## Security Notes

- Never commit your `.env` file to version control
- Add `.env` to your `.gitignore` file
- For production, use environment variables provided by your hosting platform
- Regularly rotate your API keys and OAuth credentials

## Production Deployment

When deploying to production:

1. Update OAuth consent screen to "Published" (after testing)
2. Add your production domain to:
   - Authorized JavaScript origins
   - Authorized redirect URIs
3. Update environment variables in your hosting platform
4. Test the integration in production

## Additional Resources

- [Google Drive API Documentation](https://developers.google.com/drive/api)
- [OAuth 2.0 for Client-side Web Applications](https://developers.google.com/identity/protocols/oauth2/javascript-implicit-flow)
- [Google Cloud Console](https://console.cloud.google.com/)
