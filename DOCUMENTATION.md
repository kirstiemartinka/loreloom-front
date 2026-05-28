# PROJECT DOCUMENTATION

![Project Requirements](./assets/project-requirements.png)

-----

## Backend Project changes - updated via cPanel File Manager:

.env
world.controller.js
world.data.service.js
template.controller.js
template.data.service.js
template.object.controller.js
template.object.data.service.js

-----

## NOTES ON CRUD OPERATIONS:

**Authentication**
    - A public /auth/register route needs to be added to the backend to allow for user self-registration. 
    - As of right now, a user must submit a request (first, last, and email) for an admin to approve - the admin will send back a temporary password for the user's initial login. There is currently no implementation of user's resetting their own passwords. The admin is using the "createUser" export function from /api/users.js - the POST /users route requires admin authentication.

*Deleting / Archiving / Restoring*
    - 

**Templates - Updating**
    - Not allowing updates to templates or its fields at this time for frontend developement, for either users or admin.

-----

## DIRECTORIES

### API

There are 3 main groupings of API files - 
1. API Connection - **axios-config.js** - Defines the base URL and creates an axios instance. Stores in AsyncStorage, since mobile applications do not utilize session storage or cookies. Defines request interceptors (*to add auth token to all requests*) and response interceptors (*error handling*).
2. Authentication - **auth.js** - Defines the functions for **login** and **register**, though **register** is not currently in use - see notes above.
3. Data Access Files - For example, the data access to database tables, such as "users.js", "worlds.js", and "templates.js". Each file has a brief description, and has export functions for get, getById, create, update, and delete.

### CONTEXTS

**AuthContext.jsx** - Creates context for user authentication and creates an AuthProvider to wrap the application in. This checks user authentication when logging in and when opening the app - this also removes any stored data when logging out of the application. Returns an AuthContext Provider - the values can be access by called the useAuth custom hook (allows any screen to access the user, token, login, logout, isLoading, and isAuthenticated), and the children are whatever components nested inside, which is the RoutLayoutNav (and everything it renders).

### APP

**_layout.jsx** - Creates two components - **(1) RootLayoutNav**, which will route a user to either /login, /admin, or /worlds based on authentication and adminsitration abilities. **(2) RootLayout**, which returns the RootLayoutNav wrapped within the AuthProvder from AuthContext.jsx - this is exported and is used for file-based routing throughout the application (every screen is wrapped with this layout).

**index.jsx** - This is the base route - "/". This screen is designed to check authentication and immediately redirect to either /login, /admin, or /worlds. This handles the initial app launch and the first navigation - _layout.jsx will then detect that isAuthenticated has been changed once a user has logged in (or logged out).

**about.jsx** - An about us page describing LoreLoom's goals.
    - On mobile - When "Submit Request" is pressed, the user is redirected out of LoreLoom to their mailing app. The data entered on the contact form is reformatted into the email body with the "To:" email filled out properly. The user must push send to fully submit the request.
**contact.jsx** - A contact form for users to fill out and send to the email on file.
    - On mobile - When "Submit Form" is pressed, the user is redirected out of LoreLoom to their mailing app. The data entered on the contact form is reformatted into the email body with the "To:" email filled out properly. The user must push send to fully submit the request.
**profile.jsx** - A user's account settings. Can see and edit their first name, last name, andd email address (and save changes).
**subscription.jsx** - Where the user can upgrade from a free tier plan to a premium tier - currently a work in progress and is not implemented, just the screen can be viewed.

1. (tabs) - Holds the pages for the tabs, and is only shown prior to login authentication. Disappear once authenticated and logged in - the RootLayout checks isAuthenticated and routes to either /worlds or /admin.
    - Login, Register, About Us, Contact Us
        - About Us and Contact Us are imported from the ./app/about.jsx and ./app/contact.jsx.
2. worlds - Holds the page with a list of a user's worlds. A new world can be created, or the user can navigate into a world that is already created to start making updates.
    - _layout, index, create
3. world-objects - 
4. admin - 

### COMPONENTS

1. BackButton - Back Button to Previous Screen
1. CustomButton - Custom Button
1. CustomScreen - Custom Screen
1. CustomText - Custom Text (Title, Subtitle, Label)
1. EmptyState - "Nothing here yet." - No Data Available to be Fetched
1. ErrorRetry - Retry Fetching Data
1. LoadingState - Loading State of Fetching Data
1. SettingsButton - Settings Button (Profile, About Us, Contact Us, Subscription, Logout)
1. Spacer - Extra Spacing
1. SubmitButton - Submit Button - For Forms
1. WipBadge - Work In Progress Badge Banner