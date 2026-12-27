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

The app needs the API from [mybudee-backend](https://github.com/canikwe/mybudee-backend) to run. Follow the backend's instructions first: its server runs on localhost:3000.

The frontend is a Next.js app and needs Node 24. With [nvm](https://github.com/nvm-sh/nvm), `nvm use` in the repo picks it up from `.nvmrc`.

```bash
npm install
REACT_APP_BASE_URL=http://localhost:3000/api/v1 npm run dev
```

The app then runs on [localhost:3001](http://localhost:3001). How it's built, and how to run its unit tests and Cypress specs, are in [docs/app.md](docs/app.md).

## Deploying

How the site reaches staging and production, where its settings live and how to roll back are explained in the [deployment guide](docs/deploying.md).

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

[GPL-3.0](https://choosealicense.com/licenses/gpl-3.0/)
