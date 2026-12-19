import { Router } from 'express';
import * as menuCtrl from '../controllers/menu.controller.js';
import { searchCatalog } from '../controllers/search.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { menuQuerySchema, searchQuerySchema, reviewBodySchema } from '../validators/catalog.validator.js';

const router = Router();

router.get('/settings/public', menuCtrl.getPublicSettings);
router.get('/categories', menuCtrl.getCategories);
router.get('/search', validate(searchQuerySchema, 'query'), searchCatalog);
router.get('/menu', validate(menuQuerySchema, 'query'), menuCtrl.getMenu);
router.get('/menu/:slug', menuCtrl.getFoodItemBySlug);
router.get('/coupons/active', menuCtrl.getActiveCoupons);
router.get('/reviews/food/:foodItemId', menuCtrl.getFoodReviews);
router.post('/reviews', requireAuth, validate(reviewBodySchema), menuCtrl.createReview);

export default router;
