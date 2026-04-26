const db = require('../db');

const STEPS_QUERY = `
  SELECT rs.id as release_step_id, rs.completed, s.id as step_id, s.key, s.label, s.order_index
  FROM release_steps rs
  JOIN steps s ON rs.step_id = s.id
  WHERE rs.release_id = $1
  ORDER BY s.order_index ASC
`;

function computeStatus(completedStepsCount, totalStepsCount) {
  if (completedStepsCount === 0) return 'planned';
  if (completedStepsCount === totalStepsCount) return 'done';
  return 'ongoing';
}

function formatStepRows(rows) {
  return rows.map(row => ({
    id: row.release_step_id,
    completed: row.completed,
    step: {
      id: row.step_id,
      key: row.key,
      label: row.label,
      orderIndex: row.order_index
    }
  }));
}

async function getSteps() {
  const result = await db.query('SELECT * FROM steps ORDER BY order_index ASC');
  return result.rows.map(row => ({
    id: row.id,
    key: row.key,
    label: row.label,
    orderIndex: row.order_index
  }));
}

async function getReleases() {
  const result = await db.query(`
    SELECT r.*,
      (SELECT COUNT(*) FROM release_steps rs WHERE rs.release_id = r.id) as total_steps_count,
      (SELECT COUNT(*) FROM release_steps rs WHERE rs.release_id = r.id AND rs.completed = true) as completed_steps_count
    FROM releases r
    ORDER BY r.created_at DESC
  `);
  return result.rows.map(row => ({
    id: row.id,
    name: row.name,
    releaseDate: row.release_date,
    additionalInfo: row.additional_info,
    createdAt: row.created_at,
    completedStepsCount: parseInt(row.completed_steps_count, 10),
    totalStepsCount: parseInt(row.total_steps_count, 10)
  }));
}

async function getRelease(id) {
  const releaseResult = await db.query('SELECT * FROM releases WHERE id = $1', [id]);
  if (releaseResult.rows.length === 0) return null;

  const row = releaseResult.rows[0];
  const stepsResult = await db.query(STEPS_QUERY, [id]);
  const steps = formatStepRows(stepsResult.rows);
  const completedStepsCount = stepsResult.rows.filter(r => r.completed).length;

  return {
    id: row.id,
    name: row.name,
    releaseDate: row.release_date,
    additionalInfo: row.additional_info,
    createdAt: row.created_at,
    completedStepsCount,
    totalStepsCount: steps.length,
    _steps: steps
  };
}

async function getStepsForRelease(releaseId) {
  const result = await db.query(STEPS_QUERY, [releaseId]);
  return formatStepRows(result.rows);
}

async function getStepCounts(releaseId) {
  const result = await db.query(
    `SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE completed) as completed
     FROM release_steps WHERE release_id = $1`,
    [releaseId]
  );
  return {
    totalStepsCount: parseInt(result.rows[0].total, 10),
    completedStepsCount: parseInt(result.rows[0].completed, 10)
  };
}

async function createRelease(input) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const releaseResult = await client.query(
      'INSERT INTO releases (name, release_date, additional_info) VALUES ($1, $2, $3) RETURNING *',
      [input.name, input.releaseDate, input.additionalInfo]
    );
    const release = releaseResult.rows[0];

    const stepsResult = await client.query('SELECT id FROM steps ORDER BY order_index ASC');
    if (stepsResult.rows.length > 0) {
      const placeholders = stepsResult.rows.map((_, i) => `($1, $${i + 2}, false)`).join(', ');
      await client.query(
        `INSERT INTO release_steps (release_id, step_id, completed) VALUES ${placeholders}`,
        [release.id, ...stepsResult.rows.map(r => r.id)]
      );
    }

    await client.query('COMMIT');
    return {
      id: release.id,
      name: release.name,
      releaseDate: release.release_date,
      additionalInfo: release.additional_info,
      createdAt: release.created_at,
      completedStepsCount: 0,
      totalStepsCount: stepsResult.rows.length
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function updateRelease(id, input) {
  const result = await db.query(
    'UPDATE releases SET additional_info = $1 WHERE id = $2 RETURNING *',
    [input.additionalInfo, id]
  );
  if (result.rows.length === 0) throw new Error('Release not found');
  const row = result.rows[0];
  return {
    id: row.id,
    name: row.name,
    releaseDate: row.release_date,
    additionalInfo: row.additional_info,
    createdAt: row.created_at
  };
}

async function deleteRelease(id) {
  const result = await db.query('DELETE FROM releases WHERE id = $1', [id]);
  return result.rowCount > 0;
}

async function toggleStep(releaseId, stepId) {
  const result = await db.query(`
    UPDATE release_steps
    SET completed = NOT release_steps.completed
    FROM steps
    WHERE release_steps.step_id = steps.id
      AND release_steps.release_id = $1
      AND release_steps.step_id = $2
    RETURNING release_steps.id, release_steps.completed,
              steps.id AS step_id, steps.key, steps.label, steps.order_index
  `, [releaseId, stepId]);
  if (result.rows.length === 0) throw new Error('Release step not found');

  const row = result.rows[0];
  return {
    id: row.id,
    completed: row.completed,
    step: {
      id: row.step_id,
      key: row.key,
      label: row.label,
      orderIndex: row.order_index
    }
  };
}

module.exports = {
  computeStatus,
  getSteps,
  getReleases,
  getRelease,
  getStepsForRelease,
  getStepCounts,
  createRelease,
  updateRelease,
  deleteRelease,
  toggleStep
};
