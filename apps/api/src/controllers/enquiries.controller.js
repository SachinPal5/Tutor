const enquiryService = require('../services/enquiries.service');
const logger = require('../lib/logger');

async function list(req, res, next) {
  try {
    const { status, page = 0, limit = 20, search = '' } = req.query;
    const result = await enquiryService.listEnquiries({ status, page: parseInt(page), limit: parseInt(limit), search });
    res.json(result);
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const enquiry = await enquiryService.getEnquiry(req.params.id);
    res.json(enquiry);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const enquiry = await enquiryService.createEnquiry(req.body);
    logger.info(`New enquiry from ${req.body.email}`);
    res.status(201).json(enquiry);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const enquiry = await enquiryService.updateEnquiry(req.params.id, req.body);
    res.json(enquiry);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const result = await enquiryService.deleteEnquiry(req.params.id);
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { list, getOne, create, update, remove };
