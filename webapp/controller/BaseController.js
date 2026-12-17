sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/m/MessageItem"
], function (Controller, Filter, MessageItem) {
	"use strict";

	return Controller.extend("com.tupras.zhrempprofile.controller.BaseController", {
		getRouter: function () {
			return this.getOwnerComponent().getRouter();
		},
		getModel: function (sName) {
			if (sName) {
				return this.getView().getModel(sName);
			} else {
				return this.getView().getModel("mainView");
			}

		},
		setModel: function (oModel, sName) {
			if (sName) {
				return this.getView().setModel(oModel, sName);
			} else {
				return this.getView().setModel(oModel, "mainView");
			}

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
				var oMessageTemplate = new MessageItem({
					type: "{message>type}",
					title: "{message>message}",
					description: "{message>description}",
					groupName: "{message>groupName}"
				});

				var oPopover = this.getView().byId("popover");
				if (!oPopover) { oPopover = new sap.m.MessagePopover("popover"); }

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
			var oMessage = {
				message: pMessage,
				type: ptype,
				description: pDescr
			};
			switch (ptype) {
				case "S":
					oMessage.type = "Success";
					break;
				case "E":
					oMessage.type = "Error";
					break;
				case "W":
					oMessage.type = "Warning";
					break;
				default:
					oMessage.type = "None";
			}

			if (!pDescr) { oMessage.description = pMessage; }

			sap.ui.getCore().getMessageManager().addMessages(
				new sap.ui.core.message.Message({
					message: oMessage.message,
					type: oMessage.type,
					description: oMessage.description,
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
					if (pState !== "Error"){ pState = aMessages[i].type; }
					oContent.push(new sap.m.MessageStrip({
						text: aMessages[i].message,
						type: aMessages[i].type
					}));
				}
				this._BCClearMessageManager();
				var dialog = new sap.m.Dialog({
					title: othat.getBundleText("info"),
					type: "Message",
					state: pState,
					content: oContent,
					beginButton: new sap.m.Button({
						text: "OK",
						press: function () {
							dialog.close();
						}
					}),
					afterClose: function () {
						for (i = 0; i < aMessages.length; i += 1) {
							if (aMessages[i].type !== "Error") { sap.ui.getCore().getMessageManager().removeMessages(aMessages[i]); }
						}
						dialog.destroy();
					}
				});
				dialog.open();
			}
		},
		_BChandleVHOpen: function (oEvent, aFilters) {
			var title = "";
			var oId = "/sKeyValue";
			if (!this._oDialog) {
				this._oDialog = null;
			}
			var oMainModel = this.getModel("mainView");
			this._oDialogId = oEvent.getParameter("id").split("--")[1];
			this._oSHFieldId = oEvent.getParameter("id");
			this._oDialog = new sap.m.SelectDialog({
				title: title,
				noDataText: "No Data Found",
				growingThreshold: 20,
				cancel: this._BChandleVHClose,
				confirm: [this._BChandleVHClose, this, oMainModel],
				search: this._BChandleVHSearch,
				items: {
					path: oId,
					template: new sap.m.StandardListItem({
						title: "{Key}",
						description: "{Value}",
						iconDensityAware: false,
						iconInset: false,
						type: "Active"
					})
				}
			});
			this._oDialogsPath = oEvent.getSource().getBinding("value").sPath;
			this._oDialog.setModel(this.getModel());
			this._oDialog.getBinding("items").filter(aFilters);
			jQuery.sap.syncStyleClass("sapUiSizeCompact", this.getView(), this._oDialog);
			this._oDialog.open();
		},
		_BChandleVHClose: function (oEvent) {
			var aContexts = oEvent.getParameter("selectedContexts");
			var oModel = oEvent.getSource().getModel();
			if (aContexts) {
				var oId = this._oDialogsPath; //sPath + this._oDialogId.split("_")[1];
				var oIdText = oId + "_tx"; //+ this._oDialogId.split("_")[1];
				var sId = "";
				if (aContexts) {
					for (var i = 0; i < aContexts.length; i += 1) {
						var oSelected = oModel.getProperty(aContexts[i].sPath);
						oModel.setProperty(oId, oSelected.Key);
						if (oId.substring(0, 6) === "/Pnnnn") {
							try {
								sId = this._oSHFieldId;
								this.getView().byId(this._oSHFieldId).setValue(this.getModel().getProperty(aContexts[i].sPath).Key);
							} catch (err) { }
						} else {
							try {
								sId = this._oDialogId;
								this.getView().byId(this._oDialogId).setValue(this.getModel().getProperty(aContexts[i].sPath).Key);
							} catch (err) { }
						}
					}

					oEvent.getSource().getBinding("items").filter([]);
					sap.ui.controller("com.tupras.zhrempprofile.controller.Main")._BChandleVHCloseMain(sId, oSelected, this.getModel("mainView"),this);
				}
			}
		},
		_BChandleVHSearch: function (oEvent) {
			var sValue = oEvent.getParameter("value");
			var aFilter = [];
			try {
				var oCombinedFilter = oEvent.getParameter("itemsBinding").oCombinedFilter;
				if (oCombinedFilter) {
					if (oCombinedFilter.aFilters) {
						for (var i = 0; i < oCombinedFilter.aFilters.length; i += 1) {
							if (oCombinedFilter.aFilters[i].oValue1 !== undefined) {
								aFilter.push(oCombinedFilter.aFilters[i]);
							}
						}
					} else {
						aFilter.push(new Filter(oCombinedFilter.sPath, oCombinedFilter.sOperator, oCombinedFilter.oValue1));
					}
				} else if (oEvent.getParameter("itemsBinding").aFilters) {
					aFilter = oEvent.getParameter("itemsBinding").aFilters;
				}
			} catch (err) { }
			aFilter.push(new Filter("Value", sap.ui.model.FilterOperator.StartsWith, sValue));
			var oBinding = oEvent.getSource().getBinding("items");
			oBinding.filter(aFilter);
		},
		createDateUTC: function (date) {
			if (date) {
				return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds()));
			}
		}

	});
});