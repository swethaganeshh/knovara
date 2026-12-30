import {z} from 'zod';
export const RegisterSchema=z.object({
    name:z.string().min(1,"Name is required").max(50,"Name must be at most 50 characters long"),
    email:z.string().email("Invalid email address"),
    password:z.string().min(8,"password should be  at least 8 charachter long")

});
export const LoginSchema=z.object({
    email:z.string().email("Invalid email address"),
    password:z.string().min(8,"password should be  at least 8 charachter long")
});
