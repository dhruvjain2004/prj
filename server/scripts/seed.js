const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Coach = require('../models/Coach');
const Player = require('../models/Player');
const Session = require('../models/Session');

// Load environment variables
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/attendance-tracker';

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Coach.deleteMany({});
    await Player.deleteMany({});
    await Session.deleteMany({});
    console.log('Cleared existing data');

    // Create coaches
    const coaches = [
      {
        username: 'coach_john',
        password: 'password123',
        name: 'John Smith',
        ageGroup: 'U12',
        email: 'john.smith@academy.com'
      },
      {
        username: 'coach_sarah',
        password: 'password123',
        name: 'Sarah Johnson',
        ageGroup: 'U14',
        email: 'sarah.johnson@academy.com'
      }
    ];

    const createdCoaches = await Coach.insertMany(coaches);
    console.log('Created coaches:', createdCoaches.length);

    // Create players
    const players = [
      // U12 players
      {
        name: 'Alex Thompson',
        age: 11,
        ageGroup: 'U12',
        email: 'alex.thompson@email.com',
        phone: '+1234567890',
        parentName: 'Mike Thompson',
        parentPhone: '+1234567891',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      {
        name: 'Emma Wilson',
        age: 12,
        ageGroup: 'U12',
        email: 'emma.wilson@email.com',
        phone: '+1234567892',
        parentName: 'Lisa Wilson',
        parentPhone: '+1234567893',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      {
        name: 'James Brown',
        age: 11,
        ageGroup: 'U12',
        email: 'james.brown@email.com',
        phone: '+1234567894',
        parentName: 'David Brown',
        parentPhone: '+1234567895',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      {
        name: 'Sophie Davis',
        age: 12,
        ageGroup: 'U12',
        email: 'sophie.davis@email.com',
        phone: '+1234567896',
        parentName: 'Maria Davis',
        parentPhone: '+1234567897',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      {
        name: 'Oliver Miller',
        age: 11,
        ageGroup: 'U12',
        email: 'oliver.miller@email.com',
        phone: '+1234567898',
        parentName: 'Robert Miller',
        parentPhone: '+1234567899',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      // U14 players
      {
        name: 'Isabella Garcia',
        age: 13,
        ageGroup: 'U14',
        email: 'isabella.garcia@email.com',
        phone: '+1234567800',
        parentName: 'Carlos Garcia',
        parentPhone: '+1234567801',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      {
        name: 'Liam Anderson',
        age: 14,
        ageGroup: 'U14',
        email: 'liam.anderson@email.com',
        phone: '+1234567802',
        parentName: 'Jennifer Anderson',
        parentPhone: '+1234567803',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      {
        name: 'Mia Taylor',
        age: 13,
        ageGroup: 'U14',
        email: 'mia.taylor@email.com',
        phone: '+1234567804',
        parentName: 'Michael Taylor',
        parentPhone: '+1234567805',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      {
        name: 'Noah Martinez',
        age: 14,
        ageGroup: 'U14',
        email: 'noah.martinez@email.com',
        phone: '+1234567806',
        parentName: 'Elena Martinez',
        parentPhone: '+1234567807',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      },
      {
        name: 'Ava Rodriguez',
        age: 13,
        ageGroup: 'U14',
        email: 'ava.rodriguez@email.com',
        phone: '+1234567808',
        parentName: 'Antonio Rodriguez',
        parentPhone: '+1234567809',
        trainingPlan: { sessionsPerMonth: 12, complimentarySessions: 3 }
      }
    ];

    const createdPlayers = await Player.insertMany(players);
    console.log('Created players:', createdPlayers.length);

    // Create sample sessions for today
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const sessions = [
      {
        date: today,
        timeSlot: 'morning',
        ageGroup: 'U12',
        coach: createdCoaches[0]._id,
        status: 'scheduled'
      },
      {
        date: today,
        timeSlot: 'evening',
        ageGroup: 'U12',
        coach: createdCoaches[0]._id,
        status: 'scheduled'
      },
      {
        date: today,
        timeSlot: 'morning',
        ageGroup: 'U14',
        coach: createdCoaches[1]._id,
        status: 'scheduled'
      },
      {
        date: today,
        timeSlot: 'evening',
        ageGroup: 'U14',
        coach: createdCoaches[1]._id,
        status: 'scheduled'
      }
    ];

    const createdSessions = await Session.insertMany(sessions);
    console.log('Created sessions:', createdSessions.length);

    console.log('\n=== SEED DATA SUMMARY ===');
    console.log('Coaches created:', createdCoaches.length);
    console.log('Players created:', createdPlayers.length);
    console.log('Sessions created:', createdSessions.length);
    console.log('\n=== LOGIN CREDENTIALS ===');
    console.log('Coach 1 (U12): username=coach_john, password=password123');
    console.log('Coach 2 (U14): username=coach_sarah, password=password123');
    console.log('\nSeed data created successfully!');

  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run seed if this file is executed directly
if (require.main === module) {
  seedData();
}

module.exports = seedData;
