import { Router } from 'express';
import * as resCtrl from '../controllers/reservation.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  availabilityQuerySchema,
  createReservationSchema,
  cancelReservationSchema,
} from '../validators/reservation.validator.js';

const router = Router();

router.get('/availability', validate(availabilityQuerySchema, 'query'), resCtrl.checkAvailability);
router.post('/', requireAuth, validate(createReservationSchema), resCtrl.createReservation);
router.get('/my', requireAuth, resCtrl.getMyReservations);
router.patch(
  '/:bookingNumber/cancel',
  requireAuth,
  validate(cancelReservationSchema),
  resCtrl.cancelMyReservation
);

export default router;
