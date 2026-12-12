require('dotenv/config');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// c = create, r = read, u = update, d = delete, v = review, x = verify, k = cancel
const matrix = {
  admin: {
    users: 'crud', farmers: 'crud', programs: 'crud', 'supply-items': 'crudv',
    'stock-movements': 'crud', requests: 'crudvk', distributions: 'crx',
    suppliers: 'crud', 'cancellation-policies': 'crud', feedback: 'cr',
    'authorization-policies': 'ru', reports: 'r', 'audit-logs': 'r', barangays: 'crud',
    'eligibility-criteria': 'ru', 'eligibility-assessments': 'cru',
  },
  officer: {
    farmers: 'cru', programs: 'r', 'supply-items': 'r', requests: 'cruv',
    distributions: 'rx', suppliers: 'r', 'cancellation-policies': 'r',
    feedback: 'cr', reports: 'r', barangays: 'r', 'eligibility-criteria': 'r',
    'eligibility-assessments': 'cru',
  },
  clerk: {
    farmers: 'r', programs: 'r', 'supply-items': 'cru', 'stock-movements': 'cr',
    requests: 'r', distributions: 'cr', suppliers: 'cru',
    'cancellation-policies': 'r', reports: 'r', feedback: 'r', barangays: 'r',
    'eligibility-criteria': 'r', 'eligibility-assessments': 'r',
  },
};

const actionName = {
  c: 'create',
  r: 'read',
  u: 'update',
  d: 'delete',
  v: 'review',
  x: 'verify',
  k: 'cancel',
};

async function main() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Roles
    const roles = [
      ['admin', 'Manages users, programs, supplies, and policies'],
      ['officer', 'Registers farmers and reviews assistance requests'],
      ['clerk', 'Manages stock and records distributions'],
    ];

    for (const [name, description] of roles) {
      await client.query(
        `INSERT INTO roles (name, description)
         VALUES ($1, $2)
         ON CONFLICT (name) DO NOTHING`,
        [name, description],
      );
    }

    const roleResult = await client.query(
      'SELECT id, name FROM roles',
    );

    const roleIds = {};
    for (const role of roleResult.rows) {
      roleIds[role.name] = role.id;
    }

    // Ensure every role in the permission matrix exists.
    for (const role of Object.keys(matrix)) {
      if (!roleIds[role]) {
        throw new Error(`Required role "${role}" was not found.`);
      }
    }

    // Add missing default permissions without deleting or overwriting
    // permissions already configured by an administrator.
    for (const [role, resources] of Object.entries(matrix)) {
      for (const [resource, letters] of Object.entries(resources)) {
        for (const letter of letters) {
          const action = actionName[letter];

          await client.query(
            `INSERT INTO authorization_policies
              (role_id, permission_name, description, is_granted)
             VALUES ($1, $2, $3, true)
             ON CONFLICT (role_id, permission_name) DO NOTHING`,
            [
              roleIds[role],
              `${resource}:${action}`,
              `${role} may ${action} ${resource}`,
            ],
          );
        }
      }
    }

    // Barangays: insert sample records only if the table is empty.
    const barangayCount = await client.query(
      'SELECT COUNT(*)::int AS n FROM barangays',
    );

    if (barangayCount.rows[0].n === 0) {
      for (const name of [
        'Sample Barangay 1',
        'Sample Barangay 2',
        'Sample Barangay 3',
      ]) {
        await client.query(
          `INSERT INTO barangays (name, municipality)
           VALUES ($1, $2)`,
          [name, 'Sample Municipality'],
        );
      }
    }

    // Admin user: create only if it does not already exist.
    const adminEmail = 'admin@farmassist.local';

    const existingAdmin = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [adminEmail],
    );

    if (existingAdmin.rowCount === 0) {
      const password = process.env.SEED_ADMIN_PASSWORD;

      if (!password || password.length < 8) {
        throw new Error(
          'SEED_ADMIN_PASSWORD must be set and contain at least 8 characters to create the initial admin account.',
        );
      }

      const hash = await bcrypt.hash(password, 12);

      await client.query(
        `INSERT INTO users
          (role_id, full_name, email, password_hash)
         VALUES ($1, $2, $3, $4)`,
        [
          roleIds.admin,
          'System Administrator',
          adminEmail,
          hash,
        ],
      );

      console.log('Initial admin account created.');
    } else {
      console.log('Existing admin account preserved.');
    }

    await client.query('COMMIT');
    console.log('Seed finished successfully.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());