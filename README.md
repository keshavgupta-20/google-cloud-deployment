# Contact Manager - Three-Tier Application

A modern, full-featured CRUD Contact Manager application built with a three-tier architecture, deployed on **Google Cloud App Engine** with **Cloud SQL (MySQL)**. Features a beautiful multi-page UI with dashboard, favorites, settings, and more!

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Platform](https://img.shields.io/badge/platform-Google%20Cloud-4285F4)

## 🌐 Live Demo

**Production URL:** https://contact-mangerr.el.r.appspot.com

## 📁 Project Structure

```
three-tier-application/
├── app.yaml                    # Google App Engine configuration
├── package.json                # Node.js dependencies
├── database/
│   └── schema.sql              # MySQL database schema
├── server/
│   └── server.js               # Express.js REST API server
├── client/
│   ├── css/
│   │   └── styles.css          # Shared CSS styles
│   ├── js/
│   │   └── app.js              # Shared JavaScript logic
│   ├── index.html              # Dashboard page
│   ├── contacts.html           # All contacts page
│   ├── favorites.html          # Favorite contacts page
│   ├── add-contact.html        # Add new contact page
│   ├── settings.html           # Settings page
│   └── about.html              # About page
└── README.md
```

## 🚀 Deployment

### Production (Google Cloud App Engine)

The application is deployed on Google Cloud App Engine with Cloud SQL for MySQL.

#### Prerequisites
- Google Cloud SDK installed
- A Google Cloud project with billing enabled
- Cloud SQL instance with MySQL database

#### Deploy to App Engine

```bash
gcloud app deploy app.yaml --quiet
```

#### View Logs

```bash
gcloud app logs tail -s default
```

#### Open in Browser

```bash
gcloud app browse
```

### Local Development

#### Prerequisites

- **Node.js** (v18 or higher)
- **MySQL** (v5.7 or higher)

#### Step 1: Set Up the Database

1. Open MySQL Workbench or connect to MySQL via terminal:
   ```bash
   mysql -u root -p
   ```

2. Run the SQL script to create the database and table:
   ```sql
   source path/to/database/schema.sql
   ```

#### Step 2: Install Dependencies

```bash
npm install
```

#### Step 3: Set Environment Variables (Optional)

For local development, the server defaults to localhost. You can override with environment variables:

```bash
set DB_HOST=localhost
set DB_USER=root
set DB_PASSWORD=yourpassword
set DB_NAME=contact_db
```

#### Step 4: Start the Server

```bash
npm start
```

The server will run on `http://localhost:3000`

#### Step 5: Open the Frontend

Open `client/index.html` in your web browser or use Live Server extension in VS Code.

## � Pages

| Page | Description |
|------|-------------|
| **Dashboard** (`index.html`) | Overview with stats, recent contacts, and activity log |
| **All Contacts** (`contacts.html`) | Full contact list with search, filter, and grid/table views |
| **Favorites** (`favorites.html`) | Quick access to starred contacts |
| **Add Contact** (`add-contact.html`) | Form to add new contacts |
| **Settings** (`settings.html`) | App configuration and data management |
| **About** (`about.html`) | App information and tech stack |

## 📡 API Endpoints

| Method | Endpoint         | Description          |
|--------|------------------|----------------------|
| GET    | /contacts        | Get all contacts     |
| GET    | /contacts/:id    | Get a single contact |
| POST   | /contacts        | Add a new contact    |
| PUT    | /contacts/:id    | Update a contact     |
| DELETE | /contacts/:id    | Delete a contact     |
| GET    | /health          | Health check endpoint |

### Example Requests

**Add a contact:**
```bash
curl -X POST https://contact-mangerr.el.r.appspot.com/contacts \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "phone": "555-0100"}'
```

**Get all contacts:**
```bash
curl https://contact-mangerr.el.r.appspot.com/contacts
```

**Update a contact:**
```bash
curl -X PUT https://contact-mangerr.el.r.appspot.com/contacts/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane Doe", "email": "jane@example.com", "phone": "555-0101"}'
```

**Delete a contact:**
```bash
curl -X DELETE https://contact-mangerr.el.r.appspot.com/contacts/1
```

**Health check:**
```bash
curl https://contact-mangerr.el.r.appspot.com/health
```

## 🎨 Features

- ✅ **Multi-Page Application** - Dashboard, Contacts, Favorites, Settings, About pages
- ✅ **CRUD Operations** - Create, Read, Update, Delete contacts
- ✅ **Modern UI Design** - Beautiful gradient colors, cards, and animations
- ✅ **Sidebar Navigation** - Easy navigation between pages
- ✅ **Dashboard Stats** - View total contacts, recent additions, favorites
- ✅ **Activity Log** - Track recent actions (add, edit, delete)
- ✅ **Favorites System** - Star important contacts for quick access
- ✅ **Search & Filter** - Find contacts quickly with real-time search
- ✅ **Grid/Table Views** - Switch between different view layouts
- ✅ **Export Contacts** - Download contacts as JSON
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile
- ✅ **XSS Protection** - Secure input handling
- ✅ **LocalStorage** - Persist favorites and activity across sessions

## 🛠️ Technologies Used

### Data Tier
- **Google Cloud SQL** - Managed MySQL database
- **MySQL** - Relational database

### Logic Tier
- **Google App Engine** - Serverless application platform
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **mysql2** - MySQL driver for Node.js
- **cors** - CORS middleware

### Presentation Tier
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS Variables, Flexbox, Grid
- **Vanilla JavaScript** - Fetch API, LocalStorage, DOM manipulation
- **Font Awesome** - Icon library
- **Google Fonts (Inter)** - Typography

## ⚙️ Configuration

### app.yaml

The `app.yaml` file configures Google App Engine:

- **Runtime:** Node.js 20
- **Instance Class:** F1 (automatic scaling)
- **Cloud SQL:** Connected via Unix socket
- **Handlers:** Static files and API routes

### Environment Variables

| Variable    | Description                          |
|-------------|--------------------------------------|
| DB_HOST     | Cloud SQL socket path or hostname    |
| DB_USER     | Database username                    |
| DB_PASSWORD | Database password                    |
| DB_NAME     | Database name                        |
| PORT        | Server port (default: 8080)          |

## 📝 License

MIT License
