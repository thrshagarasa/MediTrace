
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "medivault.db");

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
    } else {
        console.log("MediVault SQLite Database Connected!");
    }
});

db.serialize(() => {

    // 1. PATIENTS TABLE
    db.run(`
        CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            mobile TEXT UNIQUE NOT NULL,
            email TEXT,
            password TEXT NOT NULL,
            is_verified INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // 2. DOCTORS TABLE
    db.run(`
        CREATE TABLE IF NOT EXISTS doctors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            hospital TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // 3. PATIENT HEALTH PROFILES
    db.run(`
        CREATE TABLE IF NOT EXISTS health_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER UNIQUE,
            dob TEXT,
            gender TEXT,
            blood_group TEXT,
            has_allergies TEXT,
            allergies TEXT,
            emergency_contact TEXT,
            FOREIGN KEY(patient_id) REFERENCES patients(id)
        )
    `);

    // 4. MEDICAL RECORDS
    db.run(`
        CREATE TABLE IF NOT EXISTS medical_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            record_type TEXT NOT NULL,
            hospital TEXT,
            department TEXT,
            record_date TEXT,
            description TEXT,
            file_name TEXT,
            file_path TEXT,
            uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(patient_id) REFERENCES patients(id)
        )
    `);

    // 5. OTP VERIFICATION
    db.run(`
        CREATE TABLE IF NOT EXISTS otp_verifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            otp_hash TEXT NOT NULL,
            expires_at DATETIME NOT NULL,
            attempts INTEGER DEFAULT 0,
            FOREIGN KEY(patient_id) REFERENCES patients(id)
        )
    `);

    // 6. QR TOKENS
    db.run(`
        CREATE TABLE IF NOT EXISTS qr_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            token_hash TEXT UNIQUE NOT NULL,
            is_active INTEGER DEFAULT 1,
            FOREIGN KEY(patient_id) REFERENCES patients(id)
        )
    `);

    // 7. ACCESS REQUESTS
    db.run(`
        CREATE TABLE IF NOT EXISTS access_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            doctor_id INTEGER NOT NULL,
            status TEXT DEFAULT 'PENDING',
            requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(patient_id) REFERENCES patients(id),
            FOREIGN KEY(doctor_id) REFERENCES doctors(id)
        )
    `);

    // 8. ACCESS PERMISSIONS
    db.run(`
        CREATE TABLE IF NOT EXISTS access_permissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            request_id INTEGER UNIQUE NOT NULL,
            expires_at DATETIME NOT NULL,
            revoked_at DATETIME,
            FOREIGN KEY(request_id) REFERENCES access_requests(id)
        )
    `);

    // 9. ADD MEDICAL REGISTRATION ID TO EXISTING DOCTORS TABLE
    db.all("PRAGMA table_info(doctors)", (err, columns) => {

        if (err) {
            console.error("Doctor table check failed:", err.message);
            return;
        }

        const hasMedicalId = columns.some(
            column => column.name === "medical_id"
        );

        const createMedicalIdIndex = () => {

            db.run(`
                CREATE UNIQUE INDEX IF NOT EXISTS
                idx_doctors_medical_id
                ON doctors(medical_id)
            `, (indexErr) => {

                if (indexErr) {
                    console.error(
                        "Medical ID index creation failed:",
                        indexErr.message
                    );
                    return;
                }

                console.log("Medical Registration ID is ready!");
            });
        };

        if (hasMedicalId) {

            console.log("Medical ID column already exists.");

            createMedicalIdIndex();

        } else {

            db.run(
                "ALTER TABLE doctors ADD COLUMN medical_id TEXT",
                (alterErr) => {

                    if (alterErr) {
                        console.error(
                            "Medical ID column addition failed:",
                            alterErr.message
                        );
                        return;
                    }

                    console.log("Medical ID column added successfully.");

                    createMedicalIdIndex();
                }
            );
        }
    });

});

module.exports = db;
