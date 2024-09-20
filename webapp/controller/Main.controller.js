sap.ui.define([
    "com/tupras/zhrempprofile/controller/BaseController",
	"com/tupras/zhrempprofile/model/formatter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/MessageBox"
],
function (BaseController,formatter,Filter,FilterOperator,MessageBox) {
    "use strict";

    return BaseController.extend("com.tupras.zhrempprofile.controller.Main", {
		formatter: formatter,
		onInit: function () {
			var that = this;
			var oModelSAP = this.getOwnerComponent().getModel("sap");
			var oModel = new sap.ui.model.json.JSONModel();
			var aFilters = [];
			this.getView().addStyleClass(this.getOwnerComponent().getContentDensityClass());
			this.setModel(oModel, "mainView");
			this._oBusy = new sap.m.BusyDialog();
		//Hata verdiği için kapattım - Sezgin
		//	if (sap.ushell) {
		//		this.oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
		//	}
			this._getDefaults();

			oModelSAP.attachRequestCompleted(function (oEvent) {
				var entityName = oEvent.getParameter("url").split("?", 1)[0];
				if (entityName === "EmployeeInfoSet") {
					var sGuid = that.getModel().getProperty("/Address/Guid");
					that._getAttach("UploadCollection0006", sGuid);
				}
			});

        },
        _getDefaults: function () {
			var othat = this;
			var oModel = this.getModel();
			var oModelSAP = this.getOwnerComponent().getModel("sap");
			var aFilters = [
				new Filter("Fieldname", FilterOperator.EQ, "State"),
				new Filter("Fieldname", FilterOperator.EQ, "Subty0021"),
				new Filter("Fieldname", FilterOperator.EQ, "Gesch"),
				new Filter("Fieldname", FilterOperator.EQ, "Statu"),
				new Filter("Fieldname", FilterOperator.EQ, "Land1"),
				new Filter("Fieldname", FilterOperator.EQ, "Kdsvh"),
				new Filter("Fieldname", FilterOperator.EQ, "Slart"),
				new Filter("Fieldname", FilterOperator.EQ, "Ausbi"),
				new Filter("Fieldname", FilterOperator.EQ, "Fachr"),
				new Filter("Fieldname", FilterOperator.EQ, "Slabs"),
				new Filter("Fieldname", FilterOperator.EQ, "Ausgr"),
				new Filter("Fieldname", FilterOperator.EQ, "Schcd"),
				new Filter("Fieldname", FilterOperator.EQ, "Faccd"),
				new Filter("Fieldname", FilterOperator.EQ, "Anzeh0022"),
				new Filter("Fieldname", FilterOperator.EQ, "Subty0105"), 
			];

			oModelSAP.read("/KeyValueSet", {
				filters: aFilters,
				success: function (oData) {
					var appModel = othat.getOwnerComponent().getModel("app");
					if (oData) {
						oModel.setProperty("/sKeyValue", oData.results);
						appModel.setProperty("/sKeyValue", oData.results);
						othat._getUserInfo("/User");
					}
				}
			});

			var sServiceUrl = this.getOwnerComponent().getModel("sap").sServiceUrl;
			var sUploadUrl = sServiceUrl + "/PersonelDataFileSet";
			oModel.setProperty("/AttachmentUploadUrl", sUploadUrl);
		},
        _getUserInfo: function (pPropertyName) {
			var oModel = this.getModel();
			var oModelSAP = this.getOwnerComponent().getModel("sap");
			var aFilters = [];
			var othat = this;
			this._oBusy.open();
			aFilters.push(new Filter("Pernr", FilterOperator.EQ, ""));
			oModelSAP.read("/EmployeeInfoSet", {
				urlParameters: {
					"$expand": "toAddress,toCommunication,toEducation"
				},
				filters: aFilters,
				success: function (oData) {
					if (oData) {
						oModel.setProperty(pPropertyName, oData.results[0]);
						oModel.setProperty("/Communication", oData.results[0].toCommunication.results);
						oModel.setProperty("/Address", oData.results[0].toAddress.results[0]);
					    oModel.setProperty("/Education", oData.results[0].toEducation.results);
						// oModel.setProperty("/Family", oData.results[0].toFamily.results);
						// oModel.setProperty("/Bank", oData.results[0].toBank.results[0]);
						// oModel.setProperty("/Dates", oData.results[0].toDates.results[0]);
						// oModel.setProperty("/RecurringPayments", oData.results[0].toRecurringPayments.results);
						// oModel.setProperty("/ExecutionAlimony", oData.results[0].toExecutionAlimony.results);
						// oModel.setProperty("/FringeBenefits", oData.results[0].toFringeBenefits.results[0]);
						// oModel.setProperty("/Loan", oData.results[0].toLoan.results);
						othat._oBusy.close();
					}
				},
				error: function (oError) {
					othat._oBusy.close();
					var aMessages = sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/");
					for (var i = 0; i < aMessages.length; i += 1) {
						if (aMessages[i].code === "SY/530" || aMessages[i].code === "/IWBEP/CX_MGW_BUSI_EXCEPTION") sap.ui.getCore().getMessageManager()
							.removeMessages(aMessages[i]);
						continue;
					}
					othat._BCMessageDialog();
				}
			});
		},
		
		_onBtnClickXXXX: function (pId, sInfty) {
			var oModel = this.getModel();
			var othat = this;

			var oData = [];
			var oTable = "";
			var oModelName = "";
			var oDialogId = "";
			var btnEdit = "btnEdit" + sInfty;
			var btnAddNew = "btnAddNew" + sInfty;
			var btnSave = "btnSave" + sInfty;
			if (pId.split("Main--").length > 1) {
				var sId = pId.split("Main--")[1].split("_")[0].split("-")[0];
				if (pId.split("Main--").length > 2) var sIndex = pId.split("Main--")[2].split("-")[1];
			} else sId = pId;
			switch (sInfty) {
			case "0021":
				oTable = this.getView().byId("table0021");
				oModelName = "/Family";
				oDialogId = "it0021p";
				break;
			case "0022":
				oTable = this.getView().byId("table0022");
				oModelName = "/Education";
				oDialogId = "it0022p";
				break;
			}

			oData = oModel.getProperty(oModelName);
			switch (sId) {
			case btnAddNew:
				var sRow = {
					Statu: "",
					Status: "New",
					Guid: 0,
					Pakey: {},
					Pernr: oModel.getProperty("/User/Pernr"),
					Pnnnn: {}
				};

				this._openDialog(oDialogId, sRow);
				break;
			case btnEdit:
				if (sIndex) {
					oData[sIndex].Status = "Edit";

					this._openDialog(oDialogId, oData[sIndex]);
				} else {
					this._BCAddMessage("W", this.getBundleText("Msg01"));
				}
				break;
			case btnSave:
				switch (sInfty) {
				case "0021":
					if (this._checkIT0021() === true)
						this._saveITnnnn(oModelName, "/PersonelData0021Set", "UploadCollection0021", true, "title0021");
					break;
				case "0022":
					//if (this._checkIT0022() === true)
						this._saveITnnnn(oModelName, "/PersonelData0022Set", "UploadCollection0022", true, "title0022");
					break;
				}
				break;
			default:
			}
			this._BCMessageDialog();
		},

		_onBtnClick0022: function (oEvent) {
			this._onBtnClickXXXX(oEvent.getParameter("id"), "0022");
		},

		_onBtnClick0006: function (oEvent) {
			var oModel = this.getModel();
			switch (oEvent.getParameter("id").split("Main--")[1]) {
			case "btnEdit0006":
				oModel.setProperty("/Address/Status", "Edit");
				break;
			case "btnSave0006":
				this._saveITnnnn("/Address", "/PersonelData0006Set", "UploadCollection0006", true, "title0006");
				break;
			case "btnAtta0006":
				var oUploadCollection = this.byId("UploadCollection");
				var oItem = {};
				oUploadCollection.openFileDialog(oItem);
				break;
			}
		},
		_onBtnClick0105: function (oEvent) {
			var oModel = this.getModel();
			var oCommunication = oModel.getProperty("/Communication");
			var btnMode = oEvent.getParameter("id").split("Main--")[1].substring(0, 11);
			var btnSubty = oEvent.getParameter("id").split("Main--")[1].split("_")[1];
			switch (btnMode) {
			case "btnEdit0105":
				for (var i = 0; i < oCommunication.length; i += 1) {
					if (oCommunication[i].Pakey.Subty === btnSubty) {
						oModel.setProperty("/Communication/" + i + "/Status", "Edit");
					}
				}
				break;
			case "btnSave0105":
				for (i = 0; i < oCommunication.length; i += 1) {
					if (oCommunication[i].Pakey.Subty === btnSubty) {
						var selIndex = i;
					}
				}
				this._saveITnnnn("/Communication/" + selIndex, "/PersonelData0105Set");
			}
		},

		_saveITnnnn: function (pModelName, pService, pCollection, pAttach, pTitle) {
			var oModel = this.getModel();
			var oModelSAP = this.getOwnerComponent().getModel("sap");
			var othat = this;
			var sData = oModel.getProperty(pModelName);

			var sCollection = pCollection + "p";
			if (pModelName === "/Address") sCollection = pCollection;
			//if (pAttach)
			//if (this._checkAttachment(sCollection, pTitle) === false) return;
			var tRequest = [];
			if (this._oDialogPnnnn) {
				tRequest.push(this._oDialogPnnnn.getModel().getData());
			} else {
				if (pModelName === "/Address" || pModelName.substring(0, 14) === "/Communication")
					tRequest.push(sData);
				else
					tRequest = sData; // 105 ve 0006 ortak kullanım için bu şekilde yapıldı
			}

			if (pModelName === "/Family") {
				tRequest[0].Pnnnn.Fgbdt = this.createDateUTC(tRequest[0].Pnnnn.Fgbdt); //Doğum tarihi
			}
			for (var index in tRequest) {
				var sRequest = {};
				sRequest = tRequest[index];
				var oRequest = {
					Guid: sRequest.Guid,
					Pakey: sRequest.Pakey,
					Pernr: sRequest.Pernr,
					Pnnnn: sRequest.Pnnnn,
					Statu: sRequest.Statu
				};

				if (sRequest.Status === "Edit") oRequest.Statu = "05";

				oModelSAP.create(pService, oRequest, {
					success: function (oData, oResponse) {
						if (oData.Return.Type === "S") {
							othat._BCAddMessage("S", oData.Return.Message);
							var oFlag = "";
							for (var i = 0; i < sData.length; i += 1) {
								if (sData[i].Guid === oData.Guid) {
									sData[i] = oData;
									oFlag = "X";
									break;
								}
								//if (sData[i].Pakey === oData.Pakey) {
								if (oData.Pakey.Begda !== null) {
									if (sData[i].Pakey.Begda.getTime() === oData.Pakey.Begda.getTime() &&
										sData[i].Pakey.Endda.getTime() === oData.Pakey.Endda.getTime() &&
										sData[i].Pakey.Objps === oData.Pakey.Objps &&
										sData[i].Pakey.Seqnr === oData.Pakey.Seqnr &&
										sData[i].Pakey.Subty === oData.Pakey.Subty) {
										sData[i] = oData;
										oFlag = "X";
										break;
									}
								}
							}

							if (oFlag === "")
								if (pModelName === "/Address" || pModelName.substring(0, 14) === "/Communication")
									sData = oData;
								else
									sData.push(oData);

							oModel.setProperty(pModelName, sData);
							othat._BCMessageDialog(); 
							othat._closeDialog();
						} else {
							othat._BCAddMessage(oData.Return.Type, oData.Return.Message);
							othat._BCMessageDialog();
						}
					},
					error: function (oError) {
						var aMessages = sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/");
						for (var i = 0; i < aMessages.length; i += 1) {
							if (aMessages[i].code === "SY/530" || aMessages[i].code === "/IWBEP/CX_MGW_BUSI_EXCEPTION") sap.ui.getCore().getMessageManager()
								.removeMessages(aMessages[i]);
							continue;
						}
						othat._BCMessageDialog();
					}
				});
			}
		},	
		_getAttach: function (sId, pGuid) {
			var oUploadCollection = this.byId(sId);
			var aFilters = [];
			switch (sId) {
			case "UploadCollection0006":
				aFilters.push(new Filter("Guid", FilterOperator.EQ, pGuid));
				oUploadCollection.getBinding("items").filter(aFilters);
				break;
			case "UploadCollection0021p":
				aFilters.push(new Filter("Guid", FilterOperator.EQ, pGuid));
				oUploadCollection.getBinding("items").filter(aFilters);
				break;
			default:
			}
		},
		onChange: function (oEvent) {
			var oModelOdata = this.getOwnerComponent().getModel("sap");
			var oUploadCollection = oEvent.getSource();
			oModelOdata.refreshSecurityToken();
			var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
				name: "x-csrf-token",
				value: oModelOdata.getHeaders()["x-csrf-token"]
			});
			oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
		},
		onBeforeUploadStarts: function (oEvent) {
			var oModel = this.getModel();
			var sGuid;
			// Header Slug
			if (oEvent.getParameter("id").split("Main--").length > 1)
				var sId = oEvent.getParameter("id").split("Main--")[1];
			else sId = oEvent.getParameter("id");
			var sInfty = "";
			switch (sId) {
			case "UploadCollection0006":
				sInfty = "0006";
				sGuid = oModel.getProperty("/Address/Guid");
				break;
			case "UploadCollection0021p":
				sInfty = "0021";
				sGuid = this._oDialogPnnnn.getModel().getData().Guid;
				break;
			}
			var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
				name: "slug",
				value: sInfty + "|" + this.TrCharConvert(oEvent.getParameter("fileName"))
			});
			oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);

			var oCustomerHeaderGuid = new sap.m.UploadCollectionParameter({
				name: "guid",
				value: sGuid
			});
			oEvent.getParameters().addHeaderParameter(oCustomerHeaderGuid);
		},

		onUploadComplete: function (oEvent) {
			var sId = oEvent.getParameter("id").split("Main--")[1];
			var oUploadCollection = this.getView().byId(sId);
			oUploadCollection.getBinding("items").refresh();

		},

		onFileDeleted: function (oEvent) {
			var oModelSAP = this.getOwnerComponent().getModel("sap");
			var oUploadCollection = oEvent.getSource();
			var documentId = oEvent.getParameter("documentId");
			var sGuid = documentId.split("|")[0];
			var sDocid = documentId.split("|")[1];
			var sPath = oModelSAP.createKey("/PersonelDataFileSet", {
				Guid: sGuid,
				Docid: sDocid
			});
			sPath = sPath + "/$value";

			oModelSAP.remove(sPath, {
				success: function (oData, oResponse) {
					oUploadCollection.getBinding("items").refresh();
				},
				error: function (oError) {
					if (oError) {
						if (oError.responseText) {
							var oErrorMessage = JSON.parse(oError.responseText);
							MessageBox.error(oErrorMessage.error.message.value);
						}
					}
				}
			});
		},
		TrCharConvert: function (text) {
			var trMap = {
				'çÇ': 'c',
				'ğĞ': 'g',
				'şŞ': 's',
				'üÜ': 'u',
				'ıİ': 'i',
				'öÖ': 'o'
			};
			for (var key in trMap) {
				text = text.replace(new RegExp('[' + key + ']', 'g'), trMap[key]);
			}
			return text;
		},		
		_closeDialog: function (oEvent) {
			if (!this._oDialogPnnnn) return;
			try {
				oEvent.getSource().getParent().getParent().getParent().getParent().getParent().getParent().getParent().close();
			} catch (err) {}
			try {
				this._oDialogPnnnn.close();
			} catch (err) {}
			this._oDialogPnnnn.destroy();
			this._oDialogPnnnn = undefined;
		},
		_handleVHOpen: function (oEvent) {
			var aFilters = [];
			if (!this._oDialog) {
				this._oDialog = null;
			}
			var aId = oEvent.getParameter("id").split('Main--');
			if (aId.length > 1)
				var sId = aId[1];
			else sId = aId[0];
			switch (sId) {
			case "id_Fgbld":
				aFilters.push(new Filter("Fieldname", "EQ", "Land1"));
				break;
			case "id_Fanat":
				aFilters.push(new Filter("Fieldname", "EQ", "Land1"));
				break;
			case  "id_Schcd" || "id_Ausbi"  :
				aFilters.push(new Filter("Filter", "EQ", oEvent.getSource().getModel().getData().Pnnnn.Slart));
			case "id_Sltp1" :
				aFilters.push(new Filter("Fieldname", "EQ", "Fachr"));		
			case  "id_Sltp2":
				aFilters.push(new Filter("Fieldname", "EQ", "Fachr"));			
			default:
				var param = sId.split('_')[1];
				if (sId.split('_')[1].split('-').length > 1) param = sId.split('_')[1].split('-')[0];

				aFilters.push(new Filter("Fieldname", "EQ", param));

			}
			this._BChandleVHOpen(oEvent, aFilters);
		},

		_openDialog: function (pId, oData) {
			var sId = "com.tupras.zhrempprofile.fragments." + pId;
			this._oDialogPnnnn = this.byId(sId);

			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setData(oData);
			if (!this._oDialogPnnnn) {
				this._oDialogPnnnn = sap.ui.xmlfragment(this.getView().getId(), sId, this);
				//if (pId === "it0021p" || pId === "it9017p") {
					this._oDialogPnnnn.setContentWidth("1000px");
					this._oDialogPnnnn.setContentHeight("700px");
				//}
				this._oDialogPnnnn.setDraggable(true);
			}
			this._oDialogPnnnn.setModel(oModel);
			this.getView().addDependent(this._oDialogPnnnn);
			jQuery.sap.syncStyleClass("sapUiSizeCompact", this.getView(), this._oDialogPnnnn);
			if (pId === "it0021p") {
				this._getAttach("UploadCollection0021p", oData.Guid);
			}
			this._oDialogPnnnn.open();
		},

		_closeDialog: function (oEvent) {
			if (!this._oDialogPnnnn) return;
			try {
				oEvent.getSource().getParent().getParent().getParent().getParent().getParent().getParent().getParent().close();
			} catch (err) {}
			try {
				this._oDialogPnnnn.close();
			} catch (err) {}
			this._oDialogPnnnn.destroy();
			this._oDialogPnnnn = undefined;
		},
		_onComboBox: function (oEvent) {
			switch (oEvent.getParameter("id").split('Main--')[1]) {
			case "id_Schcd":
				sap.ui.getCore().byId("id_Insti").setValue(oEvent.getParameter("value"));
				break;
			}
		},
		_BChandleVHCloseMain: function (sId,oSelected) {
			switch (sId.split("Main--")[1]){
			case "id_Schcd":
				sap.ui.getCore().byId(sId.split("Main--")[0]+"Main--id_Insti").setValue(oSelected.Value);
				break;
			}			
		}
 

    });
});
