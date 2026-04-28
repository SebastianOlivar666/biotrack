import { initializeApp } from 'firebase/app';
import { 
  getFirestore, collection, onSnapshot, doc, 
  addDoc, query, orderBy, updateDoc
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAxE2mqwcQ7eEE87P-q4pnzW8p4DoSepBs",
  authDomain: "biotrack-web.firebaseapp.com",
  projectId: "biotrack-web",
  storageBucket: "biotrack-web.firebasestorage.app",
  messagingSenderId: "31687869010",
  appId: "1:31687869010:web:d67d995a86c247a5b6958b"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Tipos
export interface Employee {
  id?: string;
  name: string;
  department: string;
  role: string;
  isActive: boolean;
  fingerprintId: number; // ID del sensor R307
}

export interface WorkLog {
  id?: string;
  employeeId: string;
  checkIn: Date;
  checkOut: Date | null;
  date: string; // YYYY-MM-DD
  hoursWorked: number;
}

// Funciones de Firestore
export const subscribeToEmployees = (callback: (employees: Employee[]) => void) => {
  const q = query(collection(db, 'employees'));
  return onSnapshot(q, (snapshot) => {
    const employees: Employee[] = [];
    snapshot.forEach((doc) => {
      employees.push({ id: doc.id, ...doc.data() } as Employee);
    });
    callback(employees);
  });
};

export const subscribeToLogs = (callback: (logs: WorkLog[]) => void) => {
  const q = query(collection(db, 'processed_logs'), orderBy('checkIn', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const logs: WorkLog[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      logs.push({
        id: doc.id,
        employeeId: data.employeeId,
        checkIn: data.checkIn.toDate(),
        checkOut: data.checkOut ? data.checkOut.toDate() : null,
        date: data.date,
        hoursWorked: data.hoursWorked || 0
      });
    });
    callback(logs);
  });
};

// Escucha los pings crudos del ESP32 para procesarlos
// El ESP32 escribe en la colección "logs" con formato: { fingerprintId: 1, timestamp: ... }
export const listenToDevicePings = (employees: Employee[]) => {
  const q = query(collection(db, 'logs'), orderBy('timestamp', 'asc'));
  
  return onSnapshot(q, async (snapshot) => {
    snapshot.docChanges().forEach(async (change) => {
      if (change.type === 'added') {
        const data = change.doc.data();
        const fId = data.fingerprintId;
        const timestamp = data.timestamp ? data.timestamp.toDate() : new Date();
        
        // Buscar empleado con esta huella
        const emp = employees.find(e => e.fingerprintId === fId);
        if (!emp || !emp.id) return;
        
        const dateStr = timestamp.toISOString().split('T')[0];
        
        // Determinar si es entrada o salida
        // En un caso real, buscaríamos si hay un "checkIn" sin "checkOut" para hoy
        // Para simplificar: si isActive es false, es CheckIn. Si es true, es CheckOut.
        
        if (!emp.isActive) {
          // Check IN
          await addDoc(collection(db, 'processed_logs'), {
            employeeId: emp.id,
            checkIn: timestamp,
            checkOut: null,
            date: dateStr,
            hoursWorked: 0
          });
          // Actualizar estado del empleado
          await updateDoc(doc(db, 'employees', emp.id), { isActive: true });
        } else {
          // Check OUT
          // Necesitamos buscar el log abierto más reciente de este empleado
          // Aquí idealmente haríamos un query, pero para el prototipo lo simulamos:
          // Como esto ocurre en tiempo real, solo cambiamos isActive a false por ahora
          await updateDoc(doc(db, 'employees', emp.id), { isActive: false });
          
          // Nota: El cálculo real de horas requeriría leer el último 'processed_logs' abierto.
        }
      }
    });
  });
};

export const addEmployee = async (employee: Omit<Employee, 'id' | 'isActive'>) => {
  return await addDoc(collection(db, 'employees'), {
    ...employee,
    isActive: false
  });
};
