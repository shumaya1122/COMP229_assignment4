import express from 'express';
const router = express.Router();
import * as controller from '../controllers/project.controller.js';

import { requireSignin, requireAdmin } from '../middleware/auth.middleware.js';

router.get('/', requireSignin, controller.findAll);        // GET api/projects – authenticated
router.get('/:id', requireSignin, controller.findOne);     // GET api/projects/:id – authenticated
router.post('/', requireAdmin, controller.create);         // POST api/projects – admin only
router.put('/:id', requireAdmin, controller.update);       // PUT api/projects/:id – admin only
router.delete('/:id', requireAdmin, controller.deleteOne); // DELETE api/projects/:id – admin only
router.delete('/', requireAdmin, controller.deleteAll);    // DELETE api/projects – admin only

export default router;