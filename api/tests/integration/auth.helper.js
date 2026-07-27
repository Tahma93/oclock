/**
 * ============================================
 * HELPER AUTH — fixtures utilisateurs pour les tests API
 * ============================================
 * Importé par les *.spec.test.js (tests fonctionnels).
 *
 * Avant chaque test, on recrée en BDD :
 *   - un admin  → userToken  (peut POST/PATCH/DELETE protégés)
 *   - un membre → memberToken (droits limités, pour tester les 403)
 *
 * Les tokens sont des JWT signés avec JWT_SECRET (.env.test).
 */
import { beforeEach } from "mocha";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { User, Role } from "../../models/index.js";

// Tokens exportés : mis à jour à chaque beforeEach (après truncate)
export let userToken;   // utilisateur avec rôle admin
export let memberToken; // utilisateur avec rôle user (pas admin)

// Avant chaque test d'API (après le truncate de test.hook.js)
beforeEach(async () => {
    // 1. Créer les rôles
    const adminRole = await Role.create({ name: "admin" });
    const userRole = await Role.create({ name: "user" });

    // 2. Créer un user admin + hasher son JWT
    const admin = await User.create({
        username: "user_test",
        password: await argon2.hash("password123"),
    });
    await adminRole.addUser(admin);
    userToken = jwt.sign({ user_id: admin.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    // 3. Créer un user simple (pas admin) + signer son JWT
    const member = await User.create({
        username: "member_test",
        password: await argon2.hash("password123"),
    });
    await userRole.addUser(member);
    memberToken = jwt.sign({ user_id: member.id }, process.env.JWT_SECRET, { expiresIn: "1h" });
});
