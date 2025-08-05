sap.ui.define([
	"com/tupras/zhrempprofile/controller/BaseController",
	"com/tupras/zhrempprofile/model/formatter",
	"com/tupras/zhrempprofile/model/StringExtended",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	//"sap/m/plugins/UploadSetwithTable"
	"sap/m/MessageBox"
],
	function (BaseController, formatter, StringExtended, Filter, FilterOperator, MessageBox) {
		"use strict";

		return BaseController.extend("com.tupras.zhrempprofile.controller.Main", {
			formatter: formatter,
			StringExtended: StringExtended,
			onInit: function () {
				var oModel = new sap.ui.model.json.JSONModel();

				this.getView().addStyleClass(this.getOwnerComponent().getContentDensityClass());
				this.setModel(oModel, "mainView");
				this._oBusy = new sap.m.BusyDialog();
				this._getSetting();

				this._pdfViewer = new sap.m.PDFViewer({
					isTrustedSource: true
				});
				this.getView().addDependent(this._pdfViewer);

				var that = this;
				var oModelSAP = this.getOwnerComponent().getModel("sap");
				oModelSAP.attachRequestCompleted(function (oEvent) {
					var entityName = oEvent.getParameter("url").split("?", 1)[0];
					if (entityName === "AppSettingSet") {
						that._getDefaults();
						that._getUserInfo("/User");
					}
				});
			},
			onUploadPhoto: function (oEvent) {
				this._getAttachments("/User");
				this._onBtnClickXXXX(oEvent.getParameter("id"), "103");
			},

			_getSetting: function () {
				var oModel = this.getModel();
				var oModelSAP = this.getOwnerComponent().getModel("sap");

				oModelSAP.read("/AppSettingSet", {
					success: function (oData) {
						if (oData) {
							oModel.setProperty("/UI", {});
							oModel.setProperty("/UI/Address", oData.results.filter((oSetting) => oSetting.AppId === "001")[0]);
							oModel.setProperty("/UI/Family", oData.results.filter((oSetting) => oSetting.AppId === "002")[0]);
							oModel.setProperty("/UI/Education", oData.results.filter((oSetting) => oSetting.AppId === "003")[0]);
							oModel.setProperty("/UI/Membership", oData.results.filter((oSetting) => oSetting.AppId === "004")[0]);
							oModel.setProperty("/UI/Communication", oData.results.filter((oSetting) => oSetting.AppId === "005")[0]);
							oModel.setProperty("/UI/Address3", oData.results.filter((oSetting) => oSetting.AppId === "006")[0]);
							oModel.setProperty("/UI/Files001", oData.results.filter((oSetting) => oSetting.AppId === "007")[0]);
							oModel.setProperty("/UI/Files103", oData.results.filter((oSetting) => oSetting.AppId === "008")[0]);
						}
					}
				});
				var sServiceUrl = this.getOwnerComponent().getModel("sap").sServiceUrl;
				var sUploadUrl = sServiceUrl + "/PersonelDataFileSet";
				oModel.setProperty("/AttachmentUploadUrl", sUploadUrl);
			},
			_getDefaults: function () {
				var othat = this;
				var oModel = this.getModel();
				var oModelSAP = this.getOwnerComponent().getModel("sap");

				var navContact = ""; 
				var complete_url = window.location.href;
				var pieces = complete_url.split("?");
				var params = pieces[1].split("&");
				$.each(params, function (key, value) {
					var param_value = value.split("=");
					if (param_value[0] == "navContact") {
						navContact = param_value[1].substring(0, 1);
					} 
				});
				if (navContact == "X") {
					var oObjectPageLayout = this.byId("ObjectPageLayout");
					var oObjectPageSection = this.byId("id_OPS_it0105");
					oObjectPageLayout.setSelectedSection(oObjectPageSection);
					var oIconTab = this.byId("id_OPSS_it0105_icon");
					oIconTab.setSelectedKey(2);
				}

				this._oBusy.open();
				var aFilters = [
					new Filter("Fieldname", FilterOperator.EQ, "State"),
					new Filter("Fieldname", FilterOperator.EQ, "Subty0021"),
					new Filter("Fieldname", FilterOperator.EQ, "Subty0057"),
					new Filter("Fieldname", FilterOperator.EQ, "Subty0006"),
					new Filter("Fieldname", FilterOperator.EQ, "Gesch"),
					new Filter("Fieldname", FilterOperator.EQ, "Statu"),
					new Filter("Fieldname", FilterOperator.EQ, "Land1"),
					new Filter("Fieldname", FilterOperator.EQ, "Kdsvh"),
					new Filter("Fieldname", FilterOperator.EQ, "Fnmzu"),
					new Filter("Fieldname", FilterOperator.EQ, "Zzsap"),
					new Filter("Fieldname", FilterOperator.EQ, "Zzyak"),
					new Filter("Fieldname", FilterOperator.EQ, "Anzeh0022"),
					new Filter("Fieldname", FilterOperator.EQ, "Subty0105"),
				];
				var oUI = oModel.getProperty("/UI");
				if (oUI.Education.Visible === true) {
					aFilters.push(new Filter("Fieldname", FilterOperator.EQ, "Slart"));
					aFilters.push(new Filter("Fieldname", FilterOperator.EQ, "Ausbi"));
					aFilters.push(new Filter("Fieldname", FilterOperator.EQ, "Fachr"));
					aFilters.push(new Filter("Fieldname", FilterOperator.EQ, "Slabs"));
					aFilters.push(new Filter("Fieldname", FilterOperator.EQ, "Ausgr"));
					aFilters.push(new Filter("Fieldname", FilterOperator.EQ, "Schcd"));
					aFilters.push(new Filter("Fieldname", FilterOperator.EQ, "Faccd"));
					aFilters.push(new Filter("Fieldname", FilterOperator.EQ, "Zslrt"));
				}

				oModelSAP.read("/KeyValueSet", {
					filters: aFilters,
					success: function (oData) {
						othat._oBusy.close();
						var appModel = othat.getOwnerComponent().getModel("app");
						if (oData) {
							oModel.setProperty("/sKeyValue", oData.results);
							appModel.setProperty("/sKeyValue", oData.results);
						}
					},
					error: function (oError) {
						othat._oBusy.close();
					}
				});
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
						"$expand": "toAddress,toCommunication,toEducation,toFamily,toMembership,toFamily57"
					},
					filters: aFilters,
					success: function (oData) {
						if (oData) {
							oModel.setProperty(pPropertyName, oData.results[0]);
							oModel.setProperty("/Communication", oData.results[0].toCommunication.results);
							//oModel.setProperty("/Address", oData.results[0].toAddress.results);
							oModel.setProperty("/Education", oData.results[0].toEducation.results);
							oModel.setProperty("/Family", oData.results[0].toFamily.results);
							oModel.setProperty("/Membership", oData.results[0].toMembership.results);

							oModel.setProperty("/Family57", oData.results[0].toFamily57.results);
							oModel.setProperty("/Address", oData.results[0].toAddress.results.filter((oAddress) => oAddress.Pakey.Subty != "3"));
							oModel.setProperty("/Address3", oData.results[0].toAddress.results.filter((oAddress) => oAddress.Pakey.Subty === "3"));
							othat._getAttachments(pPropertyName);
							othat._oBusy.close();
						}
					},
					error: function (oError) {
						othat._oBusy.close();
						var aMessages = sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/");
						for (var i = 0; i < aMessages.length; i += 1) {
							if (aMessages[i].code === "SY/530" || aMessages[i].code === "/IWBEP/CX_MGW_BUSI_EXCEPTION") {
								sap.ui.getCore().getMessageManager().removeMessages(aMessages[i]);
							}
							continue;
						}
						othat._BCMessageDialog();
					}
				});
			},
			_toShortDate: function (sdate) {
				var regex = "[0-9]{4}-[0-9]{2}-[0-9]{2}";

				jQuery.sap.require("sap.ui.core.format.DateFormat");
				var oDateFormat = sap.ui.core.format.DateFormat.getInstance({ pattern: "dd.MM.yyyy", style: "short" });
				return oDateFormat.format(sdate);
			},
			_getAttachments: function (pPropertyName) {
				var oModel = this.getModel();
				var oModelSAP = this.getOwnerComponent().getModel("sap");
				var aFilters = [];
				var othat = this;
				this._oBusy.open();
				aFilters.push(new Filter("ObjectId", FilterOperator.EQ, oModel.getProperty(pPropertyName).Pernr));

				oModelSAP.read("/AttachmentSet", {
					filters: aFilters,
					success: function (oData) {
						if (oData) {
							oData.results.forEach((oItem) => {
								oItem.url = othat.getOwnerComponent().getModel("sap").sServiceUrl + "/AttachmentSet(ArcDocId='" + oItem.ArcDocId + "',ObjectId='" + oItem.ObjectId + "')/$value";
								oItem.statuses = [
									{
										title: "Dosya Adı",
										text: oItem.Filename,
										active: true
									},
									{
										title: "Güncelleme Tarihi",
										text: othat._toShortDate(oItem.ArDate),
										active: true
									}
								];
							});
							oModel.setProperty("/Files001", oData.results.filter((oSetting) => oSetting.ArObject === "ZHRIPRJ001"));
							oModel.setProperty("/Files103", oData.results.filter((oSetting) => oSetting.ArObject === "ZHRIPRJ103"));
							othat._oBusy.close();
						}
					},
					error: function (oError) {
						othat._oBusy.close();
						var aMessages = sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/");
						for (var i = 0; i < aMessages.length; i += 1) {
							if (aMessages[i].code === "SY/530" || aMessages[i].code === "/IWBEP/CX_MGW_BUSI_EXCEPTION") {
								sap.ui.getCore().getMessageManager().removeMessages(aMessages[i]);
							}
							continue;
						}
						othat._BCMessageDialog();
					}
				});
			},
			_onBtnClickXXXX: function (pId, sInfty) {

				const oModel = this.getModel();
				let oData = [];
				var oTable = "";
				var oModelName = "";
				var oDialogId = "";
				var btnEdit = "btnEdit" + sInfty;
				var btnAddNew = "btnAddNew" + sInfty;
				var btnSave = "btnSave" + sInfty;
				if (pId.split("Main--").length > 1) {
					var sId = pId.split("Main--")[1].split("_")[0].split("-")[0];
					if (pId.split("Main--").length > 2) { var sIndex = pId.split("Main--")[2].split("-")[1]; }
				} else { sId = pId; }
				switch (sInfty) {
					case "0006":
						oTable = this.getView().byId("table0006");
						oModelName = "/Address";
						oDialogId = "it0006p";
						break;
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
					case "0057":
						oTable = this.getView().byId("table0057");
						oModelName = "/Membership";
						oDialogId = "it0057p";
						break;
					case "103":
						oTable = this.getView().byId("table0006");
						oModelName = "/User";
						oDialogId = "Files103";
						break;
				}

				oData = oModel.getProperty(oModelName);
				switch (sId) {
					case btnAddNew:
						var sRow = {
							Statu: "",
							Status: "New",
							Guid: "0",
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
							case "0006":
								if (this._checkITNNNN("id_OPSS_it0006p", "UploadCollection0006", "title0006") === true) {
									this._saveITnnnn(oModelName, "/PersonelData0006Set", "UploadCollection0006", true, "title0006");
								}
								break;
							case "0021":
								if (this._checkITNNNN("id_OPSS_it0021p", "UploadCollection0021", "title0021") === true) {
									this._saveITnnnn(oModelName, "/PersonelData0021Set", "UploadCollection0021", true, "title0021");
								}
								break;
							case "0022":
								if (this._checkITNNNN("id_OPSS_it0022p", "UploadCollection0022", "title0022") === true) {
									this._saveITnnnn(oModelName, "/PersonelData0022Set", "UploadCollection0022", true, "title0022");
								}
								break;
							case "0057":
								if (this._checkITNNNN("id_OPSS_it0057p", "UploadCollection0057", "title0057") === true) {
									this._saveITnnnn(oModelName, "/PersonelData0057Set", "UploadCollection0057", true, "title0057");
								}
								break;
						}
						break;
					default:
				}
				this._BCMessageDialog();
			},
			_onBtnClick0021: function (oEvent) {
				this._onBtnClickXXXX(oEvent.getParameter("id"), "0021");
			},
			_onBtnClick0022: function (oEvent) {
				this._onBtnClickXXXX(oEvent.getParameter("id"), "0022");
			},
			_onBtnClick0057: function (oEvent) {
				this._onBtnClickXXXX(oEvent.getParameter("id"), "0057");
			},
			_onBtnClick0006: function (oEvent) {
				this._onBtnClickXXXX(oEvent.getParameter("id"), "0006");
			},
			_onBtnClick0105: function (oEvent) {
				var othat = this;
				var oModel = this.getModel();
				var oCommunication = oModel.getProperty("/Communication");
				var oAddress3 = oModel.getProperty("/Address3");
				var btnMode = oEvent.getParameter("id").split("Main--")[1].substring(0, 11);
				var btnSubty = oEvent.getParameter("id").split("Main--")[1].split("_")[1];
				switch (btnMode) {
					case "btnEdit0105":
						for (var i = 0; i < oCommunication.length; i += 1) {
							if (oCommunication[i].Pakey.Subty === btnSubty) {
								if (oModel.getProperty("/Communication/" + i + "/Status") === "Edit") {
									oModel.setProperty("/Communication/" + i + "/Status", "");
								}
								else {
									oModel.setProperty("/Communication/" + i + "/Status", "Edit");
								}
							}
						}
						break;
					case "btnSave0105":
						for (i = 0; i < oCommunication.length; i += 1) {
							if (oCommunication[i].Pakey.Subty === btnSubty) {
								var selIndex = i;
							}
						}
						var pModelName = "/Communication/" + selIndex;
						var sData = oModel.getProperty(pModelName);
						if (sData.Pakey.Subty === "0004") { // ceptel
							if (sData.Pnnnn.Usrid.length < 11 || sData.Pnnnn.Usrid.includes("_")) {
								this._BCAddMessage("E", othat.getBundleText("Err03"));
								this._BCMessageDialog();
								return;
							}
						}
						this._saveITnnnn(pModelName, "/PersonelData0105Set");
						break;
					case "btnEdit0006":
						for (i = 0; i < oAddress3.length; i += 1) {
							if (oAddress3[i].Pakey.Subty === btnSubty) {
								if (oModel.getProperty("/Address3/" + i + "/Status") === "Edit") {
									oModel.setProperty("/Address3/" + i + "/Status", "");
								}
								else {
									oModel.setProperty("/Address3/" + i + "/Status", "Edit");
								}
							}
						}
						break;
					case "btnSave0006":
						for (i = 0; i < oAddress3.length; i += 1) {
							if (oAddress3[i].Pakey.Subty === btnSubty) {
								selIndex = i;
							}
						}
						pModelName = "/Address3/" + selIndex;
						sData = oModel.getProperty(pModelName);
						if (sData.Pnnnn.Telnr.length < 11 || sData.Pnnnn.Telnr.includes("_")) {
							this._BCAddMessage("E", othat.getBundleText("Err03"));
							this._BCMessageDialog();
							return;
						}

						this._saveITnnnn(pModelName, "/PersonelData0006Set");
				}
			},
			_onBtnClickFiles: function (oEvent) {
				var oModel = this.getModel();
				var btnMode = oEvent.getParameter("id").split("Main--")[1];
				var btnSubty = btnMode.split("_")[1];
				switch (btnMode.substring(0, 12)) {
					case "btnEditFiles":
						if (oModel.getProperty("/Files" + btnSubty + "/Status") === "Edit") {
							oModel.setProperty("/Files" + btnSubty + "/Status", "");
						}
						else {
							oModel.setProperty("/Files" + btnSubty + "/Status", "Edit");
						}
				}
			},
			_checkITNNNN: function (pFormId, pCollectionId, pTitle) {
				var oModel = this._oDialogPnnnn.getModel();
				var sData = oModel.getData();
				switch (pFormId) {
					case "id_OPSS_it0006p":
						this._checkIT0006(sData);
						break;
					case "id_OPSS_it0021p":
						this._checkIT0021(sData);
						break;
					case "id_OPSS_it0057p":
						this._checkIT0057(sData);
						break;
				}

				this._onSubmitCheck(pFormId);
				if (pFormId === "id_OPSS_it0006p" && sData.Pakey.Subty === "2") {

				} else {
					this._onSubmitCheckAttach(pCollectionId, pTitle);
				}
				if (sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/").length < 1) {
					return true;
				} else {
					return false;
				}
			},
			_checkIT0006: function (sData) {
				var oData = this.getModel().getProperty("/Address");
				var othat = this;

				oData.forEach(function (Data) {
					//if (sData.Pnnnn.Telnr.length < 11 || sData.Pnnnn.Telnr.includes("_")) {
					//	othat._BCAddMessage("E", othat.getBundleText("Err03"));
					//}
					if (sData.Pnnnn.Pstlz.length != 5 && sData.Pnnnn.Pstlz.length > 0) {
						othat._BCAddMessage("E", othat.getBundleText("Err05"));
					}
				});
			},
			_checkIT0021: function (sData) {
				var oData = this.getModel().getProperty("/Family");
				var othat = this;

				oData.forEach(function (Data) {
					if (sData.Pnnnn.Zztelnr.length < 11 || sData.Pnnnn.Zztelnr.includes("_")) {
						othat._BCAddMessage("E", othat.getBundleText("Err03"));
					}
				});
			},
			_checkIT0057: function (sData) {
				var oData = this.getModel().getProperty("/Membership");
				var othat = this;
				//4 ve 7 aynı anda olamaz. 	//11 ve 8 aynı anda olamaz
				oData.forEach(function (Data) {
					if ((sData.Pnnnn.Mgart === "4" && Data.Pnnnn.Mgart === "7") || (sData.Pnnnn.Mgart === "7" && Data.Pnnnn.Mgart === "4")) {
						othat._BCAddMessage("E", othat.getBundleText("Err01"));
					}
					if ((sData.Pnnnn.Mgart === "8" && Data.Pnnnn.Mgart === "11") || (sData.Pnnnn.Mgart === "11" && Data.Pnnnn.Mgart === "8")) {
						othat._BCAddMessage("E", othat.getBundleText("Err02"));
					}
				});
			},
			_onSubmitCheckAttach: function (sId, sText) {
				var oUploadCollection = this.byId(sId);
				if (oUploadCollection) {
					if ((oUploadCollection.getItems().length === 0) && (oUploadCollection.getIncompleteItems().length === 0)) {
						this._BCAddMessage("E", this.getBundleText("Msg02", this.getBundleText(sText)));
					}
				} else {
					this._BCAddMessage("E", this.getBundleText("Msg02", this.getBundleText(sText)));
				}
			},
			_onSubmitCheck: function (sID) {

				var oForm = this.getView().byId(sID).getContent();
				var sError = true;
				var othat = this;

				oForm.forEach(function (Field) {
					if (typeof Field.getValue === "function") {
						Field.setValueState("None");
						var oLabel = Field.getLabels()[0];
						if (Field.getLabels().length > 0) {
							if ((oLabel.getProperty("required") === true) && (Field.getVisible() === true)) {
								if (!Field.getValue() || Field.getValue().length < 1) {
									Field.setValueState("Error");
									sError = false;
									sap.ui.getCore().getMessageManager().addMessages(
										new sap.ui.core.message.Message({
											message: oLabel.getProperty("text") + " zorunludur.",
											type: sap.ui.core.MessageType.Error,
											description: oLabel.getProperty("text") + " zorunludur.",
											groupName: "Zorunlu Alan",
											processor: othat.getModel()
										}));
								}
							}
						}
					}
				});
				return sError;
			},
			_saveITnnnn: function (pModelName, pService, pCollection, pAttach, pTitle) {
				var oModel = this.getModel();
				var oModelSAP = this.getOwnerComponent().getModel("sap");
				var othat = this;
				var sData = oModel.getProperty(pModelName);

				if (pModelName === "/Membership") {
					var oFamily57 = oModel.getProperty("/Family57");
					for (var tabix in oFamily57) {
						var sFMember = {};
						sFMember = oFamily57[tabix];
						if (sFMember.Pakey.Subty === "1") {
							sData[0].Pnnnn.Spouse.Fnmzu = sFMember.Pnnnn.Fnmzu;
							sData[0].Pnnnn.Spouse.Zzsap = sFMember.Pnnnn.Zzsap;
						} else {
							switch (sFMember.Pakey.Objps) {
								case "01":
									sData[0].Pnnnn.Child01.Fnmzu = sFMember.Pnnnn.Fnmzu;
									sData[0].Pnnnn.Child01.Zzsap = sFMember.Pnnnn.Zzsap;
									break;
								case "02":
									sData[0].Pnnnn.Child02.Fnmzu = sFMember.Pnnnn.Fnmzu;
									sData[0].Pnnnn.Child02.Zzsap = sFMember.Pnnnn.Zzsap;
									break;
								case "03":
									sData[0].Pnnnn.Child03.Fnmzu = sFMember.Pnnnn.Fnmzu;
									sData[0].Pnnnn.Child03.Zzsap = sFMember.Pnnnn.Zzsap;
									break;
								case "04":
									sData[0].Pnnnn.Child04.Fnmzu = sFMember.Pnnnn.Fnmzu;
									sData[0].Pnnnn.Child04.Zzsap = sFMember.Pnnnn.Zzsap;
									break;
								case "05":
									sData[0].Pnnnn.Child05.Fnmzu = sFMember.Pnnnn.Fnmzu;
									sData[0].Pnnnn.Child05.Zzsap = sFMember.Pnnnn.Zzsap;
									break;
							}
						}
					}
				}
				var tRequest = [];
				if (this._oDialogPnnnn) {
					tRequest.push(this._oDialogPnnnn.getModel().getData());
				} else {
					if (pModelName.substring(0, 14) === "/Communication" || pModelName.substring(0, 9) === "/Address3") {
						tRequest.push(sData);
					}
					else {
						tRequest = sData;
					}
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

					if (oRequest.Pakey.Begda) {
						oRequest.Pakey.Begda = this.createDateUTC(oRequest.Pakey.Begda);
					}
					if (oRequest.Pnnnn.Zbegda) {
						oRequest.Pnnnn.Zbegda = this.createDateUTC(oRequest.Pnnnn.Zbegda);
					}
					if (oRequest.Pnnnn.Zendda) {
						oRequest.Pnnnn.Zendda = this.createDateUTC(oRequest.Pnnnn.Zendda);
					}
					if (sRequest.Status === "Edit") { oRequest.Statu = "05"; }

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

								if (oFlag === "") {
									if (pModelName.substring(0, 14) === "/Communication" || pModelName.substring(0, 9) === "/Address3") {
										sData = oData;
									} else {
										sData.push(oData);
									}
								}
								if (othat._oDialogPnnnn) {
									othat._oDialogPnnnn.getModel().getData().Guid = oData.Guid;
								}
								oModel.setProperty(pModelName, sData);
								othat.uploadDocument(pCollection);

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
								{ continue; }
							}
							othat._BCMessageDialog();
						}
					});
				}
			},
			_getAttach: function (sId, pGuid) {
				var oUploadCollection = this.byId(sId);
				var aFilters = [];

				aFilters.push(new Filter("Guid", FilterOperator.EQ, pGuid));
				oUploadCollection.getBinding("items").filter(aFilters);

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
				var sGuid;
				// Header Slug
				if (oEvent.getParameter("id").split("Main--").length > 1) {
					var sId = oEvent.getParameter("id").split("Main--")[1];
				} else { sId = oEvent.getParameter("id"); }
				var sInfty = "";
				const oItem = oEvent.getParameter("item");
				oItem.removeAllHeaderFields();
				oItem.addHeaderField(
					new sap.ui.core.Item({
						key: "x-csrf-token",
						text: this.getModel("sap").getSecurityToken(),
					})
				);

				switch (sId) {
					case "UploadCollection0006":
						sInfty = "0006";
						sGuid = this._oDialogPnnnn.getModel().getData().Guid;
						break;
					case "UploadCollection0021":
						sInfty = "0021";
						sGuid = this._oDialogPnnnn.getModel().getData().Guid;
						break;
					case "UploadCollection0022":
						sInfty = "0022";
						sGuid = this._oDialogPnnnn.getModel().getData().Guid;
						break;
					case "UploadCollection0057":
						sInfty = "0057";
						sGuid = this._oDialogPnnnn.getModel().getData().Guid;
						break;
					case "UploadSetFiles_001":
						sInfty = "ZHRIPRJ001";
						sGuid = this.getModel().getProperty("/User/Pernr");
						break;
					case "UploadSetFiles_103":
						sInfty = "ZHRIPRJ103";
						sGuid = this.getModel().getProperty("/User/Pernr");
						break;
				}
				oItem.addHeaderField(
					new sap.ui.core.Item({
						key: "slug",
						text: sInfty + "|" + this.TrCharConvert(oItem.getFileName())
					})
				);
				oItem.addHeaderField(
					new sap.ui.core.Item({
						key: "guid",
						text: sGuid
					})
				);

			},
			uploadDocument: async function (sId) {

				var oUploadSet = this.byId(sId);
				if (!oUploadSet) {
					return;
				}
				oUploadSet.setUploadEnabled(true);
				let iDocumentItemsCount = oUploadSet.getIncompleteItems().length;

				if (iDocumentItemsCount > 0) {
					const oModel = this.getOwnerComponent().getModel("sap");
					oModel.refreshSecurityToken();
					var sServiceUrl = "/sap/opu/odata/sap/ZHR_EMP_PROFILE_SRV/PersonelDataFileSet";
					oUploadSet.getIncompleteItems().forEach((oItem) => {
						oItem.setUploadUrl(sServiceUrl);
					});

					if (iDocumentItemsCount > 0) {
						await oUploadSet.upload();
					}
				}
			},
			onUploadComplete: function (oEvent) {
				var sId = oEvent.getParameter("id").split("Main--")[1];
				var oUploadCollection = this.getView().byId(sId);

				var sapMessage = oEvent.getParameter("response");
				if (sapMessage) {
					const xmlModel = new sap.ui.model.xml.XMLModel(undefined);
					xmlModel.setXML(sapMessage);
					var sMsg = "";
					sMsg = xmlModel.getProperty("/message");
					xmlModel.getProperty("/message") && MessageBox.error(sMsg);
					if (sMsg === "") {
						if (sId === "UploadSetFiles_103") {
							MessageBox.success(this.getBundleText("Msg07"));
						}
					} else {
						var oItem = oEvent.getParameter("item");
						oUploadCollection.removeItem(oItem);
						oItem.destroy();
					}
					//oUploadCollection.removeAllIncompleteItems();
				}
				oUploadCollection.getBinding("items").refresh();
			},
			onBeforeItemRemoved: function (oEvent) {
				var oUploadCollection = oEvent.getSource();
				//if (this._oDialogPnnnn.getModel().getData().Statu === "05" && (oUploadCollection.getItems().length + oUploadCollection.getIncompleteItems().length) < 2) {
				if ((oUploadCollection.getItems().length + oUploadCollection.getIncompleteItems().length) < 2) {
					oEvent.preventDefault();
					MessageBox.error(this.getBundleText("Msg05"));
				}
			},
			onFileDeleted: function (oEvent) {
				var oModelSAP = this.getOwnerComponent().getModel("sap");
				var oUploadCollection = oEvent.getSource();
				const oItem = oEvent.getParameter("item");
				var sPath = oItem.getProperty("url").split("SRV")[1];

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
				var rText = "";
				var trMap = {
					"çÇ": "c",
					"ğĞ": "g",
					"şŞ": "s",
					"üÜ": "u",
					"ıİ": "i",
					"öÖ": "o"
				};
				for (var key in trMap) {
					rText = text.replace(new RegExp("[" + key + "]", "g"), trMap[key]);
				}
				return rText;
			},
			_handleVHOpen: function (oEvent) {
				var aFilters = [];
				if (!this._oDialog) {
					this._oDialog = null;
				}
				var aId = oEvent.getParameter("id").split("Main--");
				if (aId.length > 1) {
					var sId = aId[1];
				} else { sId = aId[0]; }
				var param = sId.split("_")[1];
				if (sId.split("_")[1].split("-").length > 1) { param = sId.split("_")[1].split("-")[0]; }
				aFilters.push(new Filter("Fieldname", "EQ", param));
				switch (sId) {
					case "id_Fgbld":
						aFilters.push(new Filter("Fieldname", "EQ", "Land1"));
						break;
					case "id_Fanat":
						aFilters.push(new Filter("Fieldname", "EQ", "Land1"));
						break;
					case "id_Sltp1":
						aFilters.push(new Filter("Fieldname", "EQ", "Fachr")); break;
					case "id_Sltp2":
						aFilters.push(new Filter("Fieldname", "EQ", "Fachr")); break;
					case "id_Schcd":
						aFilters.push(new Filter("Filter", "EQ", oEvent.getSource().getModel().getData().Pnnnn.Slart)); break;
					case "id_Ausbi":
						//aFilters.push(new Filter("Filter", "EQ", oEvent.getSource().getModel().getData().Pnnnn.Ausbi));	
						break;
					default:

				}
				this._BChandleVHOpen(oEvent, aFilters);
			},
			_openDialog: function (pId, oData) {
				var sId = "com.tupras.zhrempprofile.fragments." + pId;
				this._oDialogPnnnn = this.byId(sId);
				let sData = jQuery.extend(true, {}, oData);

				var oModel = new sap.ui.model.json.JSONModel();
				oModel.setData(sData);
				if (!this._oDialogPnnnn) {
					this._oDialogPnnnn = sap.ui.xmlfragment(this.getView().getId(), sId, this);
					/*
					this._oDialogPnnnn.setContentWidth("1000px");
					this._oDialogPnnnn.setContentHeight("700px");
					*/
					this._oDialogPnnnn.setDraggable(true);
				}
				this._oDialogPnnnn.setModel(oModel);
				this.getView().addDependent(this._oDialogPnnnn);
				jQuery.sap.syncStyleClass("sapUiSizeCompact", this.getView(), this._oDialogPnnnn);
				if (pId === "it0021p") {
					this._getAttach("UploadCollection0021", oData.Guid);
					if (!oData.Pnnnn.Famsa) { oData.Pnnnn.Famsa = "1"; }
					this._filterSelectReason(oData.Pnnnn.Famsa);
				}
				if (pId === "it0057p") {
					this._getAttach("UploadCollection0057", oData.Guid);
					this._filterFamily(oData.Guid);
				}
				if (pId === "it0022p") {
					this._getAttach("UploadCollection0022", oData.Guid);
					var aFilters = [
						new Filter("Fieldname", FilterOperator.EQ, "Slabs"),
						new Filter("Filter", FilterOperator.EQ, oData.Pnnnn.Slart)
					];
					var oBinding = this.byId("id_Slabs").getBinding("items");
					oBinding.filter(aFilters);

				}
				if (pId === "it0006p") {
					this._getAttach("UploadCollection0006", oData.Guid);
				}
				this._oDialogPnnnn.open();
			},
			_closeDialog: function (oEvent) {
				if (!this._oDialogPnnnn) { return; }
				try {
					oEvent.getSource().getParent().getParent().getParent().getParent().getParent().getParent().getParent().close();
				} catch (err) { }
				try {
					this._oDialogPnnnn.close();
				} catch (err) { }
				this._oDialogPnnnn.destroy();
				this._oDialogPnnnn = undefined;
			},
			_onComboBox: function (oEvent) {
				var aFilters = [];
				switch (oEvent.getParameter("id").split("Main--")[1]) {
					case "id_Schcd":
						sap.ui.getCore().byId("id_Insti").setValue(oEvent.getParameter("value"));
						break;
					case "id_Zslrt":
						aFilters = [
							new Filter("Fieldname", FilterOperator.EQ, "Slart"),
							new Filter("Filter", FilterOperator.EQ, oEvent.getSource().getModel().getData().Pnnnn.Zslrt)
						];
						var oBinding = this.byId("id_Slart").getBinding("items");
						oBinding.filter(aFilters);
						break;
					case "id_Slart":
						aFilters = [
							new Filter("Fieldname", FilterOperator.EQ, "Slabs"),
							new Filter("Filter", FilterOperator.EQ, oEvent.getSource().getModel().getData().Pnnnn.Slart)
						];
						var oBinding = this.byId("id_Slabs").getBinding("items");
						oBinding.filter(aFilters);
						break;
				}
			},
			_onLiveChange: function (oEvent) {
				let newValue = oEvent.getParameter("value");
				var oInput = oEvent.getSource();
				oInput.setValueState(sap.ui.core.ValueState.Success);

				if (newValue.length < 11 || newValue.includes("_")) {
					oInput.setValueState(sap.ui.core.ValueState.Error);
				}
			},
			_BChandleVHCloseMain: function (sId, oSelected) {
				switch (sId.split("Main--")[1]) {
					case "id_Schcd":
						sap.ui.getCore().byId(sId.split("Main--")[0] + "Main--id_Insti").setValue(oSelected.Value);
						break;
				}
			},
			_onChangeSelect: function (oEvent) {
				var sSelectedKey = oEvent.getSource().getSelectedKey();
				switch (oEvent.getParameter("id").split("Main--")[1]) {
					case "id_SelectReason":
						var oData = this.byId("id_OPSS_it0021p").getModel().getData();
						break;
					case "id_SelectFamsa":
						oData = this.byId("id_OPSS_it0021p").getModel().getData();
						if (oData.Guid === "0") {
							switch (oData.Pnnnn.Famsa) {
								case "1": oData.Pnnnn.Emrgn = "E"; break;
								case "2": oData.Pnnnn.Emrgn = "D"; break;
								default: oData.Pnnnn.Emrgn = "G"; break;
							}
						}
						this._filterSelectReason(oData.Pnnnn.Famsa);
						return;
				}
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
				this._generateMsgStrip(oEvent.getSource().getSelectedKey());
			},
			_filterSelectReason: function (oFamsa) {
				var oFilter = [new Filter("Famsa", FilterOperator.EQ, oFamsa),
				new Filter("Famsa", FilterOperator.EQ, "")];
				var oControlBinding = this.getView().byId("id_SelectReason").getBinding("items");
				oControlBinding.filter(oFilter);
			},
			_filterFamily: function (oGuid) {
				if (oGuid !== "0000000000") {
					var oFilter = [new Filter("MGuid", FilterOperator.EQ, oGuid)];
				} else {
					oFilter = [new Filter("Guid", FilterOperator.EQ, oGuid)];
				}
				var oControlBinding = this.getView().byId("table0057_f").getBinding("items");
				oControlBinding.filter(oFilter);
			},
			_generateMsgStrip: function (sKey) {
				var sText = "";
				switch (sKey) {
					case "B":
						sText = this.getBundleText("MsgB"); break;
					case "D":
						sText = this.getBundleText("MsgD"); break;
					case "V":
						sText = this.getBundleText("MsgV"); break;
					default:
						return;
				}
				var oVC = this.getView().byId("id_SelectReasonContent"),
					oMsgStrip = new sap.m.MessageStrip("msgStrip", {
						text: sText,
						showCloseButton: true,
						type: "Information"
					});
				oVC.addContent(oMsgStrip);
			},
			_FileTemplate: function (oEvent, oFileId) {
				var oSource = this.getOwnerComponent().getModel("sap").sServiceUrl + "/FileTemplateSet('" + oFileId + "')/$value";
				this._pdfViewer.setSource(oSource);
				this._pdfViewer.setTitle("Attachment.pdf");
				this._pdfViewer.open();
			}
		});
	});
