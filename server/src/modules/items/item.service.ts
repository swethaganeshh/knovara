import pool from "../../config/database";

interface Item {
  user_id: number;
  title: string;
  content:string;
  source_type: "article" | "pdf" | "document" | "image" | "video" | "note" | "link";
  source_url?: string;


}

export const createItem=async(item:Item)=>{
    const{user_id,title,content,source_type,source_url}=item;
    const result=await pool.query("INSERT INTO items(user_id,title,content,source_type,source_url) VALUES($1,$2,$3,$4,$5) RETURNING *",[user_id,title,content,source_type,source_url]);
    return result.rows[0];
}

export const allItem = async (user_id:number) => {
  const result = await pool.query( 
    "SELECT * FROM items WHERE user_id = $1",
    [user_id]
  );
  return result.rows;
};

export const getItemById = async (itemId: string , user_id: number) => {
    const result = await pool.query(
        "SELECT * FROM items WHERE id = $1 AND user_id = $2",
        [itemId, user_id]
    );
    return result.rows[0] || null;
};