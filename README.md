# myBudee | Frontend
myBudee is a web application written with a React-Redux frontend and a Rails API backend. It gives users full CRUD capabilities over their contacts and reminders for those contacts. Styled with Semantic-React, it incorporates form validations, toast notifications, and conditional component rendering.

## The original 2019 version
The demo video and GIFs below show myBudee as it was first built in 2019, before the app was modernized.

[myBudee demo (2019)](https://youtu.be/q1ODMvxXRG0)

### Login (2019):
![myBudee Login, 2019 version](https://media.giphy.com/media/KgENfwDC4M1NiYVgLU/giphy.gif)

### Homepage (2019):
![myBudee Homepage, 2019 version](https://media.giphy.com/media/ZYKlTxLJNWLjYmjljq/giphy.gif)

### Calendar (2019):
![myBudee Calendar, 2019 version](https://media.giphy.com/media/W5SyuH1spLcYVeDEGt/giphy.gif)

### Snooze (2019):
![myBudee Snooze, 2019 version](https://media.giphy.com/media/cjKe5VJEG9t7GPeEFr/giphy.gif)

## Installation
Please note, this application requires both the frontend and the backend to run. Click [here](https://github.com/canikwe/mybudee-backend) for instructions on installing and setting up the backend. **Please follow all backend instructions _before_ proceeding with frontend installation**.

myBudee utilizes several packages for styling and functionality. Please use the package manager [npm](https://www.npmjs.com) to install all dependencies.

To start, please clone or download the repository to your computer. If you are already in your computer's terminal, cd into the directory. If you are in your computers Finder or Explorer, right-click and select an option to open the directory in your terminal.

**Make sure you are in the mybudee-frontend directory before proceeding to the next step.**

Type `npm install` to install all package dependencies.

To run the app in development mode, type `npm start` in your terminal. If backend setup instructions are complete, and the development server is up and running, the terminal should prompt you to run the frontend on localhost:3001. Select Y to load the app on your browser.

## Deploying
The site is hosted on Netlify and deployed by the CI workflow (`.github/workflows/ci.yml`), never by Netlify's own builds. After the checks and Cypress pass on a push:

- `staging` publishes the staging site, at `staging--my-budee.netlify.app`, which talks to the staging API.
- `main` publishes the production site.

If any check fails, nothing is published and both sites keep their current deploy.

Each site's settings live in a GitHub Environment (`staging` or `production`) on this repo. The variables are managed with Terraform in the `terraform/` folder of [canikwe/github-config](https://github.com/canikwe/github-config). The secret is set by hand with `gh secret set NETLIFY_AUTH_TOKEN --env <environment>`.

| Name | Kind | Used for |
|---|---|---|
| `REACT_APP_BASE_URL` | variable | The API address, fixed into the build |
| `REACT_APP_ENV` | variable | The environment name shown on `/status` |
| `NETLIFY_SITE_ID` | variable | The Netlify site to publish to |
| `NETLIFY_AUTH_TOKEN` | secret | The deploy job's Netlify token |

To see what a site is running, open `/status` on it. It shows the environment, the commit and whether the API is up.

## Contributing
Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License
[GPL-3.0](https://choosealicense.com/licenses/gpl-3.0/)
