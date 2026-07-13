# Smart Budget V2

A standalone, mobile-friendly budget dashboard for GitHub Pages. This project is separate from the existing `Budget` repository and does not modify it.

## Features
- $4,600 editable base monthly income
- Weekly paycheck entry with overtime/additional-income tracking
- Editable budget buckets and keyword rules
- Automatic category suggestions from transaction descriptions
- Overages covered by additional income first
- Local browser storage
- Responsive dark-mode dashboard

## Deploy as a new repository
1. Create a new public GitHub repository, such as `Budget-V2`.
2. Upload all files from this package to the repository root.
3. Open **Settings > Pages**.
4. Choose **Deploy from a branch**.
5. Select `main` and `/ (root)`.
6. Save.

The site will appear at a separate URL such as:
`https://schmidtcameron-crypto.github.io/Budget-V2/`

Your existing site at `https://schmidtcameron-crypto.github.io/Budget/` remains unchanged.

## Data note
Data is stored in the browser with `localStorage`. It does not automatically sync between devices.
