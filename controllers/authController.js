import passport from "passport";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/User.js";

export default class AuthController {
	static Login(req, res) {
		res.render("pages/login", {
			showNavbar: false,
			pageCSS: "/css/login.css",
			error: null
		});
	}

	static LoginPost(req, res, next) {
		passport.authenticate('local', (err, user, info) => {
			if (err) {
				return next(err);
			}
			if (!user) {
				return res.render("pages/login", {
					showNavbar: false,
					pageCSS: "/css/login.css",
					error: info.message
				});
			}
			req.logIn(user, (err) => {
				if (err) {
					return next(err);
				}
				return res.redirect("/projects");
			});
		})(req, res, next);
	}

	static Register(req, res) {
		res.render("pages/signup", {
			showNavbar: false,
			pageCSS: "/css/signup.css",
			error: null
		});
	}

	static async RegisterPost(req, res) {
		try {
			const { name, email, password, passwordConf } = req.body;
			if (password !== passwordConf) {
				return res.render("pages/signup", {
					showNavbar: false,
					pageCSS: "/css/signup.css",
					error: "Passwords do not match"
				});
			}
			const hashedPassword = await bcrypt.hash(password, 10);
			await UserModel.create({ name, email, password: hashedPassword });
			res.redirect("/auth/login");
		} catch (err) {
			res.render("pages/signup", {
				showNavbar: false,
				pageCSS: "/css/signup.css",
				error: "Error creating account"
			});
		}
	}

	static Logout(req, res, next) {
		req.logout((err) => {
			if (err) { return next(err); }
			res.redirect("/");
		});
	}
}