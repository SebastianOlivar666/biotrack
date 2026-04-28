import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAxE2mqwcQ7eEE87P-q4pnzW8p4DoSepBs",
  authDomain: "biotrack-web.firebaseapp.com",
  projectId: "biotrack-web",
  storageBucket: "biotrack-web.firebasestorage.app",
  messagingSenderId: "31687869010",
  appId: "1:31687869010:web:d67d995a86c247a5b6958b"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const seedData = async () => {
  try {
    console.log('Seeding employees...');
    const emp1 = await addDoc(collection(db, 'employees'), {
      name: 'Ana Pérez',
      department: 'Desarrollo',
      role: 'Frontend Developer',
      fingerprintId: 1,
      isActive: false
    });

    const emp2 = await addDoc(collection(db, 'employees'), {
      name: 'Carlos Rodríguez',
      department: 'Soporte',
      role: 'Técnico',
      fingerprintId: 2,
      isActive: false
    });

    const emp3 = await addDoc(collection(db, 'employees'), {
      name: 'María Gómez',
      department: 'Recursos Humanos',
      role: 'Gerente',
      fingerprintId: 3,
      isActive: false
    });

    console.log('Seeding work logs...');
    
    // Función para crear fecha aleatoria
    const getPastDate = (daysAgo, hours, minutes) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      d.setHours(hours, minutes, 0, 0);
      return d;
    };

    const logs = [
      { empId: emp1.id, daysAgo: 0, in: 8, out: 17 },
      { empId: emp2.id, daysAgo: 0, in: 9, out: null }, // Aún activo hoy
      { empId: emp3.id, daysAgo: 0, in: 7, out: 15 },
      
      { empId: emp1.id, daysAgo: 1, in: 8, out: 17 },
      { empId: emp2.id, daysAgo: 1, in: 9, out: 18 },
      { empId: emp3.id, daysAgo: 1, in: 8, out: 16 },

      { empId: emp1.id, daysAgo: 2, in: 8, out: 17 },
      { empId: emp2.id, daysAgo: 2, in: 8, out: 18 },
      
      { empId: emp1.id, daysAgo: 3, in: 8, out: 17 },
      { empId: emp2.id, daysAgo: 3, in: 9, out: 18 },
      { empId: emp3.id, daysAgo: 3, in: 7, out: 16 },
    ];

    for (const log of logs) {
      const checkInDate = getPastDate(log.daysAgo, log.in, Math.floor(Math.random() * 30));
      const dateStr = checkInDate.toISOString().split('T')[0];
      
      let checkOutDate = null;
      let hoursWorked = 0;
      
      if (log.out !== null) {
        checkOutDate = getPastDate(log.daysAgo, log.out, Math.floor(Math.random() * 30));
        hoursWorked = (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60);
      }

      await addDoc(collection(db, 'processed_logs'), {
        employeeId: log.empId,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        date: dateStr,
        hoursWorked: hoursWorked
      });
    }

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding data:', err);
    process.exit(1);
  }
};

seedData();
