import * as subjectService from '../services/subjectService.js';

/**
 * Get a list of all subjects. Responds with an array of subjects.
 */
export async function getSubjects(req, res, next) {
  try {
    const subjects = await subjectService.getAllSubjects();
    res.json(subjects);
  } catch (err) {
    next(err);
  }
}

/**
 * Get topics for a given subject id. Responds with an array of
 * topics belonging to the subject.
 */
export async function getTopics(req, res, next) {
  try {
    const { id } = req.params;
    const topics = await subjectService.getTopicsForSubject(id);
    res.json(topics);
  } catch (err) {
    next(err);
  }
}
