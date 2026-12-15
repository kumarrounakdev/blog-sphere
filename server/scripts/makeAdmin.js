require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');

const args = process.argv.slice(2);
const flags = {};
const positional = [];

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];

  if (arg.startsWith('--')) {
    const key = arg.slice(2);
    const next = args[i + 1];

    if (next && !next.startsWith('--')) {
      flags[key] = next;
      i += 1;
    } else {
      flags[key] = true;
    }
  } else {
    positional.push(arg);
  }
}

const email = (positional[0] || '').toLowerCase().trim();

function die(message) {
  console.error(`\n  ${message}\n`);
  process.exitCode = 1;
}

async function run() {
  if (!email) {
    die('Usage: npm run make-admin -- <email> [--create --name "Name" --password "Pass"]');
    return;
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    die(`"${email}" does not look like an email address.`);
    return;
  }

  await connectDB();

  let user = await User.findOne({ email }).select('+password');

  if (!user) {
    if (!flags.create) {
      die(
        `No account with ${email}.\n  Sign up through the UI first, then run this again - or pass --create to make one now.`
      );
      return;
    }

    const password = flags.password;
    if (!password || String(password).length < 6) {
      die('--create needs --password with at least 6 characters.');
      return;
    }

    user = await User.create({
      name: flags.name || email.split('@')[0],
      email,
      password,
      role: 'admin',
    });

    console.log(`\n  Created ${user.email} as admin (${user._id}).`);
    console.log('  Sign in with the password you passed to --password.\n');
    return;
  }

  if (user.role === 'admin') {
    console.log(`\n  ${user.email} is already an admin. Nothing to do.\n`);
    return;
  }

  const previous = user.role;
  user.role = 'admin';
  await user.save();

  console.log(`\n  Promoted ${user.email} from "${previous}" to "admin".`);
  console.log('  Log out and back in so the client refreshes the role it renders.\n');
}

run()
  .catch((error) => {
    console.error('\n  Failed:', error.message, '\n');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close().catch(() => {});
  });
