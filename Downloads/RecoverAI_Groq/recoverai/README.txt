=================================================
  RecoverAI — Step-by-Step Setup Instructions
=================================================

WHAT THIS IS:
  A working web app prototype for the Nakshatra Hackathon.
  HC-01: Intelligent Post-Discharge Care Companion.
  Built with React + Vite + Tailwind + Claude AI API.

-------------------------------------------------
STEP 1: Install Node.js (ONE TIME ONLY)
-------------------------------------------------
  Go to: https://nodejs.org
  Download the LTS version and install it.

  After installing, open your terminal and check:
    node -v     (should show v18 or higher)
    npm -v      (should show v9 or higher)


-------------------------------------------------
STEP 2: Get your Claude API Key (FREE)
-------------------------------------------------
  Go to: https://console.anthropic.com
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
    VITE_CLAUDE_KEY=sk-ant-YOUR_API_KEY_HERE
  With your actual API key:
    VITE_CLAUDE_KEY=sk-ant-api03-xxxxx...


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
  3. Wait 10 seconds for AI to generate
  4. See the 7-day plan appear!
  5. Click different days (Day 1, Day 2...)
  6. Try the symptom check-in — set pain to 9 and see the alert!

  To stop the server: press Ctrl+C in the terminal.


-------------------------------------------------
TROUBLESHOOTING
-------------------------------------------------
  "npm not found" error:
    → Node.js is not installed. Do Step 1 again.

  "API Error 401" in the browser:
    → Your API key is wrong. Check the .env file.

  "API Error 403" or blocked:
    → Make sure the key starts with "sk-ant-"

  Page shows but plan doesn't generate:
    → Check browser console (F12 → Console tab) for errors.

  Port already in use:
    → Type: npm run dev -- --port 3000
    → Then go to http://localhost:3000

  White screen / nothing loads:
    → Make sure you ran "npm install" first.


-------------------------------------------------
PROJECT FILE STRUCTURE
-------------------------------------------------
  recoverai/
  ├── src/
  │   ├── App.jsx          ← Main app UI (all screens)
  │   ├── generatePlan.js  ← Claude AI API call
  │   ├── main.jsx         ← React entry point
  │   └── index.css        ← Tailwind CSS imports
  ├── .env                 ← YOUR API KEY (create this)
  ├── .env.example         ← Template for .env
  ├── .gitignore
  ├── index.html
  ├── package.json
  ├── tailwind.config.js
  ├── postcss.config.js
  ├── vite.config.js
  └── README.txt           ← This file


-------------------------------------------------
FOR THE HACKATHON DEMO
-------------------------------------------------
  1. Pre-load demo patient before judges come
  2. Have the plan already generated on screen
  3. Click through Day 1 → Day 3 → Day 7
  4. Show the symptom check-in with pain = 9
  5. Show the red ALERT appearing
  6. Say: "This alert would instantly notify the caregiver"


=================================================
  Good luck at Nakshatra! — RecoverAI Team
=================================================
