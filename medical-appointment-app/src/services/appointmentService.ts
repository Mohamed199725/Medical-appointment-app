import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentReference,
  getDocs,
  orderBy,
  query,
  QuerySnapshot,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../config/firebase";
import {
  Appointment,
  AppointmentInput,
  AppointmentStatus,
  ServiceResponse,
} from "../types";

const APPOINTMENTS_COLLECTION = "appointments";

// ============= READ =============
export const fetchAppointments = async (): Promise<
  ServiceResponse<Appointment[]>
> => {
  try {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      orderBy("date", "desc"),
    );

    const querySnapshot: QuerySnapshot = await getDocs(q);
    const appointments: Appointment[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data() as Omit<Appointment, "id">;
      appointments.push({
        id: doc.id,
        ...data,
      } as Appointment);
    });

    return { success: true, data: appointments };
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return { success: false, error: (error as Error).message };
  }
};

// ============= CREATE =============
export const addAppointment = async (
  appointmentData: AppointmentInput,
): Promise<ServiceResponse<Appointment>> => {
  try {
    // Check for duplicate
    const duplicateCheck = await checkDuplicateAppointment(
      appointmentData.doctorName,
      appointmentData.date,
      appointmentData.time,
    );

    if (duplicateCheck) {
      return {
        success: false,
        error: "This doctor already has an appointment at this time",
      };
    }

    const newAppointment: Omit<Appointment, "id"> = {
      ...appointmentData,
      status: "Scheduled",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef: DocumentReference = await addDoc(
      collection(db, APPOINTMENTS_COLLECTION),
      newAppointment,
    );

    return {
      success: true,
      data: { id: docRef.id, ...newAppointment } as Appointment,
    };
  } catch (error) {
    console.error("Error adding appointment:", error);
    return { success: false, error: (error as Error).message };
  }
};

// ============= UPDATE =============
export const updateAppointment = async (
  id: string,
  updates: Partial<Appointment>,
): Promise<ServiceResponse<Appointment>> => {
  try {
    const appointmentRef = doc(db, APPOINTMENTS_COLLECTION, id);
    await updateDoc(appointmentRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });

    return {
      success: true,
      data: { id, ...updates } as Appointment,
    };
  } catch (error) {
    console.error("Error updating appointment:", error);
    return { success: false, error: (error as Error).message };
  }
};

// ============= UPDATE STATUS =============
export const updateAppointmentStatus = async (
  id: string,
  status: AppointmentStatus,
): Promise<ServiceResponse<Appointment>> => {
  try {
    const appointmentRef = doc(db, APPOINTMENTS_COLLECTION, id);
    await updateDoc(appointmentRef, {
      status,
      updatedAt: Timestamp.now(),
    });

    return {
      success: true,
      data: { id, status } as Appointment,
    };
  } catch (error) {
    console.error("Error updating status:", error);
    return { success: false, error: (error as Error).message };
  }
};

// ============= DELETE =============
export const deleteAppointment = async (
  id: string,
): Promise<ServiceResponse<string>> => {
  try {
    const appointmentRef = doc(db, APPOINTMENTS_COLLECTION, id);
    await deleteDoc(appointmentRef);

    return { success: true, data: id };
  } catch (error) {
    console.error("Error deleting appointment:", error);
    return { success: false, error: (error as Error).message };
  }
};

// ============= HELPER =============
export const checkDuplicateAppointment = async (
  doctorName: string,
  date: string,
  time: string,
): Promise<boolean> => {
  try {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      where("doctorName", "==", doctorName),
      where("date", "==", date),
      where("time", "==", time),
      where("status", "!=", "Cancelled"),
    );

    const querySnapshot: QuerySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error checking duplicate:", error);
    return false;
  }
};
