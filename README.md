# Book Exchange Website

A basic book exchange website built with Node.js, Express, and MongoDB. Users can browse, upload, and manage book listings in their community.

## Features

- **Home Page**: Browse all available books with a modern card-based layout
- **Book Details Page**: View detailed information about individual books
- **Upload Page**: Add new books to the marketplace
- **Contact Page**: Send messages to the website administrators
- **MongoDB Integration**: Persistent data storage for books and contact messages
- **Responsive Design**: Works on desktop and mobile devices

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm (comes with Node.js)

## Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Make sure MongoDB is running on your system:
   - For local MongoDB: Start MongoDB service
   - For MongoDB Atlas: Update connection string in `server.js`

4. Start the application:
   ```bash
   npm start
   ```

5. Open your browser and navigate to `http://localhost:3000`

## Usage

### Home Page (`/`)
- View all available books
- Click "View Details" to see more information about a book
- Navigate to other pages using the header menu

### Book Details Page (`/details/:id`)
- View complete book information including seller contact details
- Mark books as sold (if you're the seller)

### Upload Page (`/upload`)
- Add new books to the marketplace
- Fill in book details and your contact information
- Upload book images via URL (optional)

### Contact Page (`/contact`)
- Send messages to the website administrators
- Get help or report issues

## API Endpoints

- `GET /api/books` - Get all available books
- `GET /api/books/:id` - Get specific book details
- `POST /api/books` - Add new book
- `PUT /api/books/:id/sold` - Mark book as sold
- `POST /api/contact` - Submit contact form

## Database Schema

### Books Collection
- title (String, required)
- author (String, required)
- description (String, required)
- condition (String, enum: New, Like New, Good, Fair, Poor)
- price (Number, required)
- category (String, required)
- sellerName (String, required)
- sellerEmail (String, required)
- sellerPhone (String, required)
- imageUrl (String, optional)
- isAvailable (Boolean, default: true)
- datePosted (Date, default: now)

### Contact Collection
- name (String, required)
- email (String, required)
- subject (String, required)
- message (String, required)
- dateSubmitted (Date, default: now)

## Development

To run in development mode with auto-restart:
```bash
npm run dev
```

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Styling**: Custom CSS with responsive design
- **Dependencies**: mongoose, cors, body-parser, multer

## License

This project is licensed under the ISC License.