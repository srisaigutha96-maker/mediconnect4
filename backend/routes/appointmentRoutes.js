const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const { authMiddleware } = require('../middleware/auth');

// POST /api/appointments - Book new appointment
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { doctorId, appointmentDate, timeSlot, reason } = req.body;

        console.log('\n📅 NEW APPOINTMENT BOOKING REQUEST:');
        console.log('   Doctor ID:', doctorId);
        console.log('   Patient ID:', req.user.userId);
        console.log('   Date:', appointmentDate);
        console.log('   Time:', timeSlot);

        if (!doctorId || !appointmentDate || !timeSlot) {
            console.error('   ❌ Missing required fields');
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const patientId = req.user.userId;

        // Create appointment
        const appointment = new Appointment({
            patientId,
            doctorId,
            appointmentDate,
            timeSlot,
            reason,
            status: 'Booked'
        });

        await appointment.save();
        console.log('   ✅ Appointment created:', appointment._id);

        // CRITICAL: Create or update Doctor-Patient Relationship
        const DoctorPatient = require('../models/DoctorPatient');
        let relation = await DoctorPatient.findOne({ doctorId, patientId });

        if (!relation) {
            console.log('   📝 Creating NEW DoctorPatient relationship...');
            relation = new DoctorPatient({
                doctorId,
                patientId,
                status: 'new',
                lastVisit: appointmentDate
            });
            await relation.save();
            console.log('   ✅ DoctorPatient relationship created with status: new');
        } else {
            console.log('   📝 Updating EXISTING DoctorPatient relationship...');
            console.log('      Current status:', relation.status);

            // Update last visit
            relation.lastVisit = appointmentDate;
            if (relation.status === 'rejected') {
                relation.status = 'new'; // Reset status if previously rejected
                console.log('      Status changed from rejected -> new');
            }
            await relation.save();
            console.log('   ✅ DoctorPatient relationship updated');
            console.log('      Final status:', relation.status);
        }

        console.log('   ✅ Booking completed successfully\n');
        res.status(201).json({ message: 'Appointment booked successfully', appointment });
    } catch (error) {
        console.error('❌ Error booking appointment:', error.message);
        res.status(500).json({ message: 'Error booking appointment', error: error.message });
    }
});

// GET /api/appointments/my - Get patient's appointments
router.get('/my', authMiddleware, async (req, res) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user.userId })
            .populate('doctorId', 'name specialization consultationFee location')
            .sort({ appointmentDate: 1 });
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching appointments', error: error.message });
    }
});

// GET /api/appointments/doctor/:doctorId - Get doctor's appointments
router.get('/doctor/:doctorId', async (req, res) => {
    try {
        const appointments = await Appointment.find({ doctorId: req.params.doctorId })
            .select('appointmentDate timeSlot status')
            .sort({ appointmentDate: 1 });
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching doctor appointments', error: error.message });
    }
});

// PATCH /api/appointments/:id/cancel - Cancel appointment
router.patch('/:id/cancel', authMiddleware, async (req, res) => {
    try {
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            patientId: req.user.userId
        });

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        if (appointment.status === 'Cancelled') {
            return res.status(400).json({ message: 'Appointment is already cancelled' });
        }

        appointment.status = 'Cancelled';
        await appointment.save();

        res.json({ message: 'Appointment cancelled successfully', appointment });
    } catch (error) {
        res.status(500).json({ message: 'Error cancelling appointment', error: error.message });
    }
});

module.exports = router;
