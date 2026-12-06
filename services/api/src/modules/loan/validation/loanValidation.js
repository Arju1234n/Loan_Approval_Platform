const { body, param } = require('express-validator');

const EMPLOYMENT_STATUSES = ['Salaried', 'Self-employed', 'Contract', 'Unemployed'];
const MARITAL_STATUSES = ['Married', 'Single'];
const LOAN_PURPOSES = ['Home', 'Car', 'Education', 'Business', 'Personal'];
const PROPERTY_AREAS = ['Urban', 'Semiurban', 'Rural'];
const EDUCATION_LEVELS = ['Graduate', 'Not Graduate'];
const GENDERS = ['Male', 'Female'];
const EMPLOYER_CATEGORIES = ['Private', 'Government', 'MNC', 'Business', 'Unemployed'];

const applyLoanValidation = [
  body('income')
    .isFloat({ gt: 0 }).withMessage('income must be a number > 0.')
    .toFloat(),
  body('coApplicantIncome')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0 }).withMessage('coApplicantIncome must be >= 0.')
    .toFloat(),
  body('employmentStatus')
    .isIn(EMPLOYMENT_STATUSES).withMessage(`employmentStatus must be one of: ${EMPLOYMENT_STATUSES.join(', ')}.`),
  body('age')
    .isInt({ min: 19, max: 99 }).withMessage('age must be an integer between 19 and 99.')
    .toInt(),
  body('maritalStatus')
    .isIn(MARITAL_STATUSES).withMessage(`maritalStatus must be one of: ${MARITAL_STATUSES.join(', ')}.`),
  body('dependents')
    .optional()
    .isInt({ min: 0, max: 15 }).withMessage('dependents must be an integer between 0 and 15.')
    .toInt(),
  body('gender')
    .isIn(GENDERS).withMessage(`gender must be one of: ${GENDERS.join(', ')}.`),
  body('educationLevel')
    .isIn(EDUCATION_LEVELS).withMessage(`educationLevel must be one of: ${EDUCATION_LEVELS.join(', ')}.`),
  body('employerCategory')
    .isIn(EMPLOYER_CATEGORIES).withMessage(`employerCategory must be one of: ${EMPLOYER_CATEGORIES.join(', ')}.`)
    .custom((value, { req }) => {
      if (req.body.employmentStatus === 'Unemployed' && value !== 'Unemployed') {
        throw new Error('employerCategory must be Unemployed when employmentStatus is Unemployed.');
      }
      return true;
    }),
  body('creditScore')
    .isInt({ min: 300, max: 900 }).withMessage('creditScore must be an integer between 300 and 900.')
    .toInt(),
  body('existingLoans')
    .optional()
    .isInt({ min: 0, max: 50 }).withMessage('existingLoans must be an integer between 0 and 50.')
    .toInt(),
  body('monthlyDebtObligations')
    .optional()
    .isFloat({ min: 0 }).withMessage('monthlyDebtObligations must be >= 0.')
    .toFloat()
    .custom((value, { req }) => {
      if (Number(req.body.existingLoans || 0) > 0 && (value === undefined || value === null || Number.isNaN(Number(value)))) {
        throw new Error('monthlyDebtObligations is required when existingLoans > 0.');
      }
      return true;
    }),
  // Client dtiRatio is ignored by server-side calculation; keep optional so legacy payloads don't fail schema checks.
  body('dtiRatio').optional().isFloat({ min: 0, max: 1 }).toFloat(),
  body('savings')
    .optional()
    .isFloat({ min: 0 }).withMessage('savings must be >= 0.')
    .toFloat(),
  body('collateralValue')
    .optional()
    .isFloat({ min: 0 }).withMessage('collateralValue must be >= 0.')
    .toFloat(),
  body('loanAmount')
    .isFloat({ gt: 0 }).withMessage('loanAmount must be > 0.')
    .toFloat(),
  body('loanTerm')
    .isInt({ min: 1, max: 360 }).withMessage('loanTerm must be an integer between 1 and 360 months.')
    .toInt(),
  body('loanPurpose')
    .isIn(LOAN_PURPOSES).withMessage(`loanPurpose must be one of: ${LOAN_PURPOSES.join(', ')}.`),
  body('propertyArea')
    .isIn(PROPERTY_AREAS).withMessage(`propertyArea must be one of: ${PROPERTY_AREAS.join(', ')}.`),
];

const applicationIdValidation = [
  param('id').isMongoId().withMessage('Valid application id is required.'),
];

const respondLoanValidation = [
  body('applicantResponse')
    .trim()
    .notEmpty().withMessage('Response details are required.')
    .isLength({ min: 5, max: 1000 }).withMessage('Response must be between 5 and 1000 characters.'),
];

module.exports = { applyLoanValidation, applicationIdValidation, respondLoanValidation };
