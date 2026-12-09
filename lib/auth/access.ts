import "server-only";
import { pool } from "@/lib/db";
type AuthUser={id:string,name?:string|null,email:string};
export async function ensureAdminProfile(user:AuthUser){
 await pool.query(
  `insert into admin_profiles(user_id,display_name,access_level,is_active)
   values($1,$2,'owner',true)
   on conflict(user_id) do update set display_name=excluded.display_name,access_level='owner',is_active=true`,
  [user.id,user.name||user.email]
 );
}