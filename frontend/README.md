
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

### 6. Pages and Components folder

In the frontend directory, two of the most important folders are Pages and Components, both located at:

```bash
frontend/src/assets/
```

While these folders serve different purposes, they work together to display the necessary contents. Here’s how they differ:

**Pages Folder** - The files inside of this folder is the one responsible for rendering the whole page, such as Login, Home, Sales, and Payment Page.

**Components Folder** - This folder stores reusable elemets or sections of a page. They are used to maintain a consistent layout or style while allowing the content to change depending on where they are used.

### 7. Homepage

In **Home.jsx** file, this is where homepage was designed and where reusing components start. To gain more understanding of the connetion between Page and Components folder, take time to read this part.

So basically, **Home.jsx** is where the entire homepage is designed or coded. At the bottom of the file, you’ll find this code:

```bash
<section className='flex justify-center'>
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-7'>
        {tableData.map((table) => (
        <TableContent
            key={table.id}
            tableID = {table.id}
            name={table.name}
            time={table.session}
            status={table.status}
        />
        ))}
    </div>
</section>
```

Here, a component called **"TableContent"** is used. Data is passed into it, and with the use of map method, the component is rendered multiple times—once for each item in the data set.

Data such as ***key, name, time, and status*** are stored in a file called StaticData.jsx inside the Components folder. This static data is used temporarily since there’s no actual data available yet. The real data will originally come from the ESP32.

To sum it up, **TableContent** contains the design for the billiard table displayed on the homepage. It is called in **Home.jsx**, where different data is passed to it and displayed dynamically. This keeps the code cleaner and more organized.

### 8. To be Continued