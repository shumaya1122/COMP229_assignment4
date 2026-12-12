import express from 'express';
const router = express.Router();
import * as controller from '../controllers/user.controller.js';

import { requireSignin, requireAdmin } from '../middleware/auth.middleware.js';

router.post('/', controller.create);                        // sign up – public
router.post('/signin', controller.signin);                  // public
router.post('/signout', controller.signout);                // public
router.get('/', requireSignin, controller.findAll);         // protected (authenticated)
router.get('/:id', requireSignin, controller.findOne);      // protected (authenticated)
router.put('/:id', requireSignin, controller.update);       // protected (authenticated)
router.delete('/:id', requireSignin, controller.deleteOne); // protected (authenticated)
router.delete('/', requireAdmin, controller.deleteAll);     // admin only

export default router;