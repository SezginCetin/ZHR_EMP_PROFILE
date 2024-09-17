sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter"
], function (Controller, Filter) {
	"use strict";

	return Controller.extend("com.tupras.zhrempprofile.controller.BaseController", {
		getRouter: function () {
			return this.getOwnerComponent().getRouter();
		},
		getModel: function (sName) {
			if (sName)
				return this.getView().getModel(sName);
			else
				return this.getView().getModel("mainView");
		},
		setModel: function (oModel, sName) {
			if (sName)
				return this.getView().setModel(oModel, sName);
			else
				return this.getView().setModel(oModel, "mainView");
		},
		getResourceBundle: function () {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle();
		},
		getBundleText: function (sKey, sParameter1, sParameter2, sParameter3, sParameter4) {
			var sValue = this.getResourceBundle().getText(sKey, [sParameter1, sParameter2, sParameter3, sParameter4]);
			return sValue;
		},
		_BCInitMessageManager: function () {
			var oMessageManager = sap.ui.getCore().getMessageManager();
			oMessageManager.registerObject(this.getView(), true);
			if (!this._oMessagePopover) {
				var oMessageTemplate = new sap.m.MessageItem({
					type: '{message>type}',
					title: '{message>message}',
					description: '{message>description}',
					groupName: "{message>groupName}"
				});

				var oPopover = sap.ui.getCore().byId("popover");
				if (!oPopover)
					oPopover = new sap.m.MessagePopover("popover");
				oPopover.bindAggregation("items", {
					template: oMessageTemplate,
					path: "message>/"
				});
				this._oMessagePopover = oPopover;
				this.getView().addDependent(this._oMessagePopover);
			}
		},
		_BCAddMessage: function (ptype, pMessage, pDescr) {
			var othat = this;
			var oMsg = {
				message: pMessage,
				type: ptype,
				description: pDescr
			};
			switch (ptype) {
			case 'S':
				oMsg.type = sap.ui.core.MessageType.Success;
				break;
			case 'E':
				oMsg.type = sap.ui.core.MessageType.Error;
				break;
			case 'W':
				oMsg.type = sap.ui.core.MessageType.Warning;
				break;
			default:
				oMsg.type = sap.ui.core.MessageType.None;
			}

			if (!pDescr) oMsg.description = pMessage;

			sap.ui.getCore().getMessageManager().addMessages(
				new sap.ui.core.message.Message({
					message: oMsg.message,
					type: oMsg.type,
					description: oMsg.description,
					processor: othat.getModel()
				})
			);
		},
		_BCClearMessageManager: function () {
			sap.ui.getCore().getMessageManager().removeAllMessages();
		},
		_BCMessageDialog: function () {
			var othat = this;
			var aMessages = sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/");
			var pState = "";
			if (aMessages.length > 0) {
				var oContent = [];

				for (var i = 0; i < aMessages.length; i += 1) {
					if (pState !== "Error") pState = aMessages[i].type;
					oContent.push(new sap.m.MessageStrip({
						text: aMessages[i].message,
						type: aMessages[i].type
					}));
				}
				this._BCClearMessageManager();
				var dialog = new sap.m.Dialog({
					title: othat.getBundleText("info"),
					type: 'Message',
					state: pState,
					content: oContent,
					beginButton: new sap.m.Button({
						text: 'OK',
						press: function () {
							dialog.close();
						}
					}),
					afterClose: function () {

						for (i = 0; i < aMessages.length; i += 1) {
							if (aMessages[i].type !== "Error") sap.ui.getCore().getMessageManager().removeMessages(aMessages[i]);
						}
						dialog.destroy();

					}
				});

				dialog.open();
			}
		}
	
	
	});
});