module.exports = {
    ensureAuthenticated: function (req, res, next) {
        if (req.isAuthenticated()) {
            return next();
        }
        res.redirect('/login');
    },
    ensureDoctor: function (req, res, next) {
        if (req.isAuthenticated() && req.user.role === 'doctor') {
            return next();
        }
        res.redirect('/patient/dashboard');
    }
};
