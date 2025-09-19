const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
const PORT = 5000;
const JWT_SECRET = "your_jwt_secret_key";

app.use(cors());
app.use(express.json()); // To parse JSON requests

mongoose
    .connect("mongodb://127.0.0.1:27017/mern_auth", {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error(err));

// User Schema
const UserSchema = new mongoose.Schema({
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
});

const User = mongoose.model("User", UserSchema);

// Booking Schema
const BookingSchema = new mongoose.Schema({
    name: String,
    email: String,
    park: String,
    date: Date,
    groupSize: Number,
});

const Booking = mongoose.model("Booking", BookingSchema);

// Contact Schema
const ContactSchema = new mongoose.Schema({
    name: String,
    email: String,
    message: String,
});

const Contact = mongoose.model("Contact", ContactSchema);

// Signup Route
app.post("/signup", async (req, res) => {
    const { email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
        await User.create({ email, password: hashedPassword });
        res.status(201).send({ message: "User registered successfully" });
    } catch (err) {
        res.status(400).send({ message: "Email already exists" });
    }
});

// Login Route
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).send({ message: "User not found" });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
        return res.status(401).send({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id }, JWT_SECRET);
    res.send({ token });
});

// CRUD Routes for Booking

// Create Booking
app.post("/api/bookings", async (req, res) => {
    const { name, email, park, date, groupSize } = req.body;
    
    // Validate incoming data
    if (!name || !email || !park || !date || !groupSize) {
        return res.status(400).send({ message: "All fields are required" });
    }

    try {
        const newBooking = new Booking({ name, email, park, date, groupSize });
        await newBooking.save();
        res.status(201).send({ message: "Booking saved successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error saving booking. Please try again." });
    }
});

// Read all bookings
app.get("/api/bookings", async (req, res) => {
    try {
        const bookings = await Booking.find(); // Retrieve all bookings
        res.status(200).json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error fetching bookings. Please try again." });
    }
});

// Read a single booking by ID
app.get("/api/bookings/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const booking = await Booking.findById(id); // Find a booking by ID
        if (!booking) {
            return res.status(404).send({ message: "Booking not found" });
        }
        res.status(200).json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error fetching booking. Please try again." });
    }
});

// PUT Route for updating a booking
app.put("/api/bookings/:id", async (req, res) => {
    const { id } = req.params;
    const { name, email, park, date, groupSize } = req.body;

    // Find the booking by ID
    try {
        const booking = await Booking.findById(id);
        
        if (!booking) {
            return res.status(404).send({ message: "Booking not found" });
        }

        // Update only the fields that are provided in the request body
        if (name) booking.name = name;
        if (email) booking.email = email;
        if (park) booking.park = park;
        if (date) booking.date = date;
        if (groupSize) booking.groupSize = groupSize;

        // Save the updated booking to the database
        await booking.save();

        res.send({ message: "Booking updated successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error updating booking. Please try again." });
    }
});


// Delete Booking (DELETE) Route
app.delete("/api/bookings/:id", async (req, res) => {
    const { id } = req.params; // Extract ID from the URL

    try {
        // Find the booking by ID and delete it
        const deletedBooking = await Booking.findByIdAndDelete(id);

        if (!deletedBooking) {
            return res.status(404).send({ message: "Booking not found" });
        }

        res.status(200).send({ message: "Booking deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error deleting booking. Please try again." });
    }
});

// CRUD Routes for Contact

// Create Contact Message
app.post("/api/contact", async (req, res) => {
    const { name, email, message } = req.body;

    // Validate incoming data
    if (!name || !email || !message) {
        return res.status(400).send({ message: "All fields are required" });
    }

    try {
        const newContact = new Contact({ name, email, message });
        await newContact.save();
        res.status(201).send({ message: "Contact message saved successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error saving message. Please try again." });
    }
});

// Read all contact messages
app.get("/api/contact", async (req, res) => {
    try {
        const contacts = await Contact.find(); // Retrieve all contact messages
        res.status(200).json(contacts);
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error fetching contact messages. Please try again." });
    }
});

// Read a single contact message by ID
app.get("/api/contact/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const contact = await Contact.findById(id); // Find a contact message by ID
        if (!contact) {
            return res.status(404).send({ message: "Message not found" });
        }
        res.status(200).json(contact);
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error fetching contact message. Please try again." });
    }
});

// Update Contact Message
app.put("/api/contact/:id", async (req, res) => {
    const { id } = req.params;
    const { name, email, message } = req.body;

    try {
        const updatedContact = await Contact.findByIdAndUpdate(
            id,
            { name, email, message },
            { new: true } // Return the updated document
        );
        if (!updatedContact) {
            return res.status(404).send({ message: "Message not found" });
        }
        res.status(200).json(updatedContact); // Return the updated contact message
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error updating contact message. Please try again." });
    }
});

// Delete Contact Message
app.delete("/api/contact/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const deletedContact = await Contact.findByIdAndDelete(id); // Delete the contact message by ID
        if (!deletedContact) {
            return res.status(404).send({ message: "Message not found" });
        }
        res.status(200).send({ message: "Message deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Error deleting message. Please try again." });
    }
});

// Server Start
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
