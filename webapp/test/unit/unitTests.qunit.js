/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"comtupras/zhr_emp_profile/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
