
# Frontend Setup & Documentation

Follow the steps to setup the project environment

### 1. Repository Cloning (If not yet done, Skip this part if done)
In VSC, navigate to the left side and find ***Source Control*** tab and paste the GitHub Repository to clone.

GitHub Repository Link: https://github.com/jmmrtnz84/sargo.git

This method of cloning a repository is much better because **it already performs** the following commands:

```bash
remote origin
local git (.git folder)
git commit history
```

In other words, your local copy is fully connected (remoted) to the original repository.

### 2. Switch to Dev branch (If still on main branch)

If you’re currently on the main branch, switch to the dev branch. The dev branch is used for development work, meaning this is where you’ll pull and push code. The main branch is typically reserved for the production-ready code.

Run this command in your Terminal:

```bash
git checkout -b dev origin/dev
```

So basically this command creates a new local branch named dev, switches to it immediately, and sets it to track the remote dev branch from the repository. **Run this command if you don’t have the dev branch locally. This is typically done right after cloning the repository for the first time.**

To check if you are already in the dev branch, run this command.

```bash
git branch
````

### 3. Git Pull (Optional)

Run this command in your Terminal:

```bash
git pull
```

This ensures you have the latest changes from the dev branch, helping to prevent version conflicts.

### 4. Install Frontend Dependencies

Once everything is set up, install the frontend dependencies by running these commands in your terminal:

```bash
cd frontend
npm install
npm run dev
```

These commands navigate to the frontend folder, install the necessary dependencies, and then start the development server.

### 5. Setup the backend environment.

In this case, refer to the README file located in the backend folder. It contains instructions to set up the backend environment, which includes the system’s login functionality.

### 6. Full Frontend Documentation

Please access the link: **Bukas na toh** 

This is to understand the flow and connection between the components. In other words, it will help you grasp how the design and logic work together.