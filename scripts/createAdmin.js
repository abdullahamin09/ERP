const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    console.error('.env file not found!');
    process.exit(1);
  }
  const content = fs.readFileSync(envPath, 'utf8');
  content.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (!match) return;
    let key = match[1];
    let val = match[2] || '';
    val = val.trim();
    if (val.endsWith(';')) val = val.slice(0, -1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  });
}

async function main() {
  loadEnvFile();

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set in environment or .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const UserSchema = new mongoose.Schema({
      name: { type: String, required: true },
      username: { type: String, required: true, unique: true },
      email: { type: String, required: true, unique: true },
      password: { type: String, required: true },
    }, { timestamps: true });

    const User = mongoose.models.User || mongoose.model('User', UserSchema);

    const hashed = await bcrypt.hash('admin123', 10);

    const exists = await User.findOne({ email: 'aminaminabdullah9@gmail.com' });
    if (exists) {
      console.log('Admin user already exists. Exiting.');
      process.exit(0);
    }

    await User.create({
      name: 'Abdullah Amin',
      username: 'admin',
      email: 'aminaminabdullah9@gmail.com',
      password: hashed,
    });

    console.log('Admin created');
  } catch (err) {
    console.error('Error creating admin:', err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

main();
