import express from 'express';
const router = express.Router();
import * as controller from '../controllers/contact.controller.js';

import { requireSignin, requireAdmin } from '../middleware/auth.middleware.js';

router.get('/', requireSignin, controller.findAll);        // GET api/contacts – authenticated
router.get('/:id', requireSignin, controller.findOne);     // GET api/contacts/:id – authenticated
router.post('/', requireAdmin, controller.create);         // POST api/contacts – admin only
router.put('/:id', requireAdmin, controller.update);       // PUT api/contacts/:id – admin only
router.delete('/:id', requireAdmin, controller.deleteOne); // DELETE api/contacts/:id – admin only
router.delete('/', requireAdmin, controller.deleteAll);    // DELETE api/contacts – admin only

export default router;