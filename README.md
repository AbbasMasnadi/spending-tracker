# Pocket

Open index.html in your browser. Add a few sample expenses, refresh, and switch months. Data stays in browser storage. Clearing site data can erase it. The app uses USD.

## First commit

In PowerShell, open the spending-tracker folder and run one command at a time.

    git init -b main
    git status
    git add .gitignore README.md index.html style.css app.js
    git diff --cached --stat
    git commit -m "Build monthly spending tracker"
    git log --oneline

The staged summary should show five files. The log shows your first local snapshot.

## Connect to GitHub

Create an empty private repository named spending-tracker at https://github.com/new. Leave README, license and gitignore unchecked. Replace YOUR-USERNAME below with your GitHub username.

    git remote add origin https://github.com/YOUR-USERNAME/spending-tracker.git
    git push -u origin main

## First pull request

    git switch -c add-entertainment

In app.js insert this line above Food in the categories object.

    Entertainment: "#f0a8dc",

Refresh the page and add a movie ticket under Entertainment. Check the category total.

    git diff
    git add app.js
    git commit -m "Add Entertainment expense category"
    git push -u origin add-entertainment

On GitHub, choose Compare & pull request. Describe the change and how you tested it. Review Files changed, then merge the pull request. Bring the merged change back to your computer.

    git switch main
    git pull --ff-only
