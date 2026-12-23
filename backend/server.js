
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { CosmosClient } = require("@azure/cosmos");
const { randomUUID } = require("crypto");

const app = express();

app.use(cors());
app.use(express.json());

// ================================
// COSMOS DB CONNECTION
// ================================

const client = new CosmosClient({
    connectionString: process.env.COSMOS_CONNECTION_STRING
});

const database = client.database(process.env.DATABASE_NAME);
const container = database.container(process.env.CONTAINER_NAME);

// PARTITION KEY: /department

// ================================
// HOME ROUTE
// ================================

app.get("/", (req, res) => {
    res.send("Azure Cosmos DB CRUD Backend is Running!");
});

// ================================
// DATABASE HEALTH CHECK
// ================================

app.get("/api/health", async (req, res) => {
    try {
        await database.read();

        res.json({
            message: "Backend and Cosmos DB connected successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// ================================
// CREATE STUDENT
// ================================

app.post("/api/students", async (req, res) => {
    try {
        const { name, age, department, skills, city } = req.body;

        if (!name || !department) {
            return res.status(400).json({
                message: "Name and department are required"
            });
        }

        const student = {
            id: randomUUID(),
            name,
            age,
            department,
            skills: skills || [],
            city: city || ""
        };

        const { resource } = await container.items.create(student);

        res.status(201).json({
            message: "Student created successfully",
            student: resource
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// ================================
// READ ALL STUDENTS
// ================================

app.get("/api/students", async (req, res) => {
    try {
        const { resources } = await container.items
            .query("SELECT * FROM c")
            .fetchAll();

        res.json(resources);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// ================================
// UPDATE STUDENT
// ================================

app.put("/api/students/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const {
            name,
            age,
            department,
            skills,
            city
        } = req.body;

        if (!department) {
            return res.status(400).json({
                message: "Department is required"
            });
        }

        // Existing record partition key must be supplied
        const item = container.item(id, department);

        const { resource: existingStudent } = await item.read();

        if (!existingStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const updatedStudent = {
            ...existingStudent,
            name: name ?? existingStudent.name,
            age: age ?? existingStudent.age,
            skills: skills ?? existingStudent.skills,
            city: city ?? existingStudent.city
        };

        const { resource } = await item.replace(updatedStudent);

        res.json({
            message: "Student updated successfully",
            student: resource
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// ================================
// DELETE STUDENT
// ================================

app.delete("/api/students/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const department = req.query.department;

        if (!department) {
            return res.status(400).json({
                message: "Department is required"
            });
        }

        await container.item(id, department).delete();

        res.json({
            message: "Student deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// ================================
// START SERVER
// ================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
