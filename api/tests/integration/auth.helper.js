import { beforeEach } from "mocha";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { User, Role } from '../../models/index.js';

// Tokens JWT exportés pour authentifier les requêtes d'API
export let userToken;   // utilisateur avec rôle admin
export let memberToken; // utilisateur avec rôle user (pas admin)

// Avant chaque test d'API
beforeEach(async () => {
    // Je crée les rôles
    const adminRole = await Role.create({ name: "admin" });
    const userRole = await Role.create({ name: "user" });

    // Je crée un user admin
    const admin = await User.create({
        username: "user_test",
        password: await argon2.hash('password123')
    });
    await adminRole.addUser(admin);
    userToken = jwt.sign({ "user_id": admin.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    // Je crée un user simple (pas admin)
    const member = await User.create({
        username: "member_test",
        password: await argon2.hash('password123')
    });
    await userRole.addUser(member);
    memberToken = jwt.sign({ "user_id": member.id }, process.env.JWT_SECRET, { expiresIn: "1h" });
});
