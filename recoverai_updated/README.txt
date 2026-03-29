=================================================
  RecoverAI — Step-by-Step Setup Instructions
=================================================

WHAT THIS IS:
  A working web app prototype for the Nakshatra Hackathon.
  HC-01: Intelligent Post-Discharge Care Companion.
  Built with React + Vite + Tailwind + Groq AI API.

-------------------------------------------------
STEP 1: Install Node.js (ONE TIME ONLY)
-------------------------------------------------
  Go to: https://nodejs.org
  Download the LTS version and install it.

  After installing, open your terminal and check:
    node -v     (should show v18 or higher)
    npm -v      (should show v9 or higher)


-------------------------------------------------
STEP 2: Get your Groq API Key (FREE)
-------------------------------------------------
  Go to: https://console.groq.com
  Sign up → Go to "API Keys" → Create Key → Copy it.
  You will need this in Step 4.


-------------------------------------------------
STEP 3: Open this folder in terminal
-------------------------------------------------
  On Windows:
    Right-click the recoverai folder → "Open in Terminal"
    OR open Command Prompt and type:
      cd path\to\recoverai

  On Mac:
    Right-click the recoverai folder → "New Terminal at Folder"
    OR open Terminal and type:
      cd path/to/recoverai


-------------------------------------------------
STEP 4: Create your .env file (API Key)
-------------------------------------------------
  In the terminal, run ONE of these:

  Windows:
    copy .env.example .env

  Mac/Linux:
    cp .env.example .env

  Then open the .env file in any text editor (Notepad, VS Code).
  Replace:
    VITE_GROQ_KEY=your_groq_key_here
  With your actual API key.


-------------------------------------------------
STEP 5: Install dependencies
-------------------------------------------------
  In the terminal, run:
    npm install

  This downloads all required packages.
  Takes 1-2 minutes. Wait for it to finish.


-------------------------------------------------
STEP 6: Run the app
-------------------------------------------------
  In the terminal, run:
    npm run dev

  You will see something like:
    Local: http://localhost:5173/

  Open your browser and go to:
    http://localhost:5173


-------------------------------------------------
STEP 7: Test it
-------------------------------------------------
  1. Click "Load Demo Patient" button
  2. Click "Generate AI Recovery Plan"
  3. Wait for AI to generate
  4. A "Share with Doctor" modal will appear automatically
  5. Click different days (Day 1, Day 2...)
  6. Try the symptom check-in — set pain to 9 and see the alert!


=================================================
  NEW FEATURE: Doctor Approval via Unique Link
=================================================

HOW IT WORKS (No login needed for doctor):

  PATIENT SIDE:
  1. Patient generates their recovery plan
  2. App automatically shows a "Share with Doctor" modal
  3. A unique link is created: http://localhost:5173/approve/abc123
  4. Patient clicks "WhatsApp" or "Email" to send the link to doctor
  5. Patient's app polls every 5 seconds waiting for approval
  6. When doctor approves → green "Approved by Dr. XYZ" badge appears

  DOCTOR SIDE:
  1. Doctor opens the link on their phone (no login, no app download)
  2. Doctor sees the full 7-day recovery plan
  3. Doctor enters their name (and optional reg number + notes)
  4. Doctor clicks "Approve Recovery Plan"
  5. Done! Patient's app shows the green badge within 5 seconds.

  HOW TO TEST LOCALLY:
  1. Generate a plan → note the unique link shown in the modal
  2. Open that link in a NEW browser tab (or incognito)
  3. You'll see the Doctor Review page
  4. Enter a doctor name and click Approve
  5. Switch back to the original tab — the green badge appears!

  NOTE ON DEPLOYMENT:
  When deployed to Vercel/Netlify, the link becomes:
    https://recoverai.vercel.app/approve/abc123
  
  For Vercel: Add a vercel.json file (see below).
  For Netlify: Add a _redirects file (see below).

  VERCEL DEPLOYMENT (vercel.json):
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/" }]
  }

  NETLIFY DEPLOYMENT (_redirects file in /public folder):
  /* /index.html 200

  IMPORTANT: The approval data is stored in the browser's
  localStorage. This means the doctor's approval will only
  be visible on the same browser/device where the plan was
  generated. For a production app, you would use a real
  database (Firebase, Supabase, etc.) to store approvals
  so they sync across devices.


-------------------------------------------------
PROJECT FILE STRUCTURE
-------------------------------------------------
  recoverai/
  ├── src/
  │   ├── App.jsx              ← Main app UI + routing
  │   ├── DoctorApprovalPage.jsx ← Doctor's review & approve page
  │   ├── approvalStore.js     ← localStorage store for plans/approvals
  │   ├── generatePlan.js      ← Groq AI API call
  │   ├── main.jsx             ← React entry point
  │   └── index.css            ← Tailwind CSS imports
  ├── .env                     ← YOUR API KEY (create this)
  ├── .env.example             ← Template for .env
  ├── .gitignore
  ├── index.html
  ├── package.json
  ├── tailwind.config.js
  ├── postcss.config.js
  ├── vite.config.js
  └── README.txt               ← This file


-------------------------------------------------
FOR THE HACKATHON DEMO
-------------------------------------------------
  1. Pre-load demo patient before judges come
  2. Generate the plan → the share modal pops up
  3. Copy the approval link
  4. Open it in incognito as "the doctor"
  5. Approve it — switch back to show the green badge
  6. Say: "The doctor approved remotely, no login needed"
  7. Show the symptom check-in with pain = 9 for the red ALERT


=================================================
  Good luck at Nakshatra! — RecoverAI Team
=================================================
