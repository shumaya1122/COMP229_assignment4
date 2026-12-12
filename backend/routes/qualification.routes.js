import express from 'express';
const router = express.Router();
import * as controller from '../controllers/qualification.controller.js';

import { requireSignin, requireAdmin } from '../middleware/auth.middleware.js';

router.get('/', requireSignin, controller.findAll);        // GET api/qualifications – authenticated
router.get('/:id', requireSignin, controller.findOne);     // GET api/qualifications/:id – authenticated
router.post('/', requireAdmin, controller.create);         // POST api/qualifications – admin only
router.put('/:id', requireAdmin, controller.update);       // PUT api/qualifications/:id – admin only
router.delete('/:id', requireAdmin, controller.deleteOne); // DELETE api/qualifications/:id – admin only
router.delete('/', requireAdmin, controller.deleteAll);    // DELETE api/qualifications – admin only

export default router;