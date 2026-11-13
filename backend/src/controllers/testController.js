const { runAcademicTestSuite } = require('../tests/academicTestSuite');

exports.runTestsEndpoint = async (req, res, next) => {
  try {
    const report = await runAcademicTestSuite();
    res.json({
      success: true,
      report
    });
  } catch (err) {
    next(err);
  }
};

