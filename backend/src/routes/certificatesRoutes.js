import { Router } from 'express';
import { body } from 'express-validator';
import * as certificatesController from '../controllers/certificatesController.js';
import { authRequired } from '../middleware/auth.js';
import { roleRequired } from '../middleware/role.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authRequired);

router.get('/me', certificatesController.getMyCertificates);

router.get('/', roleRequired('admin'), certificatesController.listCertificates);

router.post(
  '/issue',
  roleRequired('admin'),
  [
    body().custom((val) => {
      const hasIds = Array.isArray(val?.registration_ids) && val.registration_ids.length > 0;
      const hasEvent = val?.event_id !== undefined && val?.event_id !== '';
      if (!hasIds && !hasEvent) {
        throw new Error('Wajib menyertakan registration_ids atau event_id.');
      }
      return true;
    }),
    validateRequest,
  ],
  certificatesController.issueCertificates
);

router.get('/template', roleRequired('admin'), certificatesController.getCertificateTemplate);
router.get(
  '/template/:eventId',
  roleRequired('admin'),
  certificatesController.getCertificateTemplate
);

const templateValidators = [
  body('signer_name').trim().notEmpty().withMessage('Nama penandatangan wajib diisi.'),
  body('signer_position').trim().notEmpty().withMessage('Jabatan penandatangan wajib diisi.'),
  validateRequest,
];

router.put(
  '/template',
  roleRequired('admin'),
  templateValidators,
  certificatesController.saveCertificateTemplate
);
router.put(
  '/template/:eventId',
  roleRequired('admin'),
  templateValidators,
  certificatesController.saveCertificateTemplate
);

export default router;
