import { pool } from "../../config/db";

const signUpUserIntoDB = async (payLoad: any) => {
  const { name, email, password, role } = payLoad;

  const result = await pool.query(
    `
      INSERT INTO users (
        name,
        email,
        password,
        role
      )
      VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, password, role],
  );

  return result;
};

const isUserExists = async (email: string) => {
  const result = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [email]
  );

  return result.rows.length > 0;
};
const loginUserIntoDB= async(email: string)=>{
  const result= await pool.query(
    `
      SELECT * FROM users
      WHERE email = $1
      `,
    [email],
  );
 return result.rows[0];
}

export const authRepository = {
  signUpUserIntoDB,
  isUserExists,
  loginUserIntoDB
};