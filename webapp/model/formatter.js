sap.ui.define([], function () {
	"use strict";

	return {

		KeyValue: function (othat, sFieldname, sFilter, sKey) {
			//console.log("sFieldname :" + sFieldname +  " sFilter :" +sFilter + " sKey :" + sKey);
			var aFilters = [];
			var Itemlist = othat.getModel("mainView").getProperty("/sKeyValue");
			aFilters.push(new sap.ui.model.Filter("Fieldname", sap.ui.model.FilterOperator.EQ, sFieldname));
			aFilters.push(new sap.ui.model.Filter("Key", sap.ui.model.FilterOperator.EQ, sKey));
			if (sFilter !== "" && sFilter !== undefined) {
				aFilters.push(new sap.ui.model.Filter("Filter", sap.ui.model.FilterOperator.EQ, sFilter));
			}
			var oBindings = othat.getModel().bindList("/sKeyValue", null, null, aFilters, null);
			return oBindings.aIndices[0] ? Itemlist[oBindings.aIndices[0]].Value : "";
		},

		KeyValueField: function (sKey, sField) {
			return sKey ? this.formatter.KeyValue(this, sField, "", sKey) : "";
		},

		KeyValueFieldF: function (sKey, sFilter, sField) {
			return sKey ? this.formatter.KeyValue(this, sField, sFilter, sKey) : "";
		},
		defaultDate: function (value) {
			if (value === "") {
				value = "00.00.0000";
			}
			return value;
		},

		toUpperCase: function(oValue) {
			if (oValue) {
				oValue.toUpperCase();
			}
		},

		EditMode: function (sStatu,sEnabled) {
			if(sEnabled){
				if(sEnabled === false){ return false }
			}
			switch (sStatu) {
			case "New":
				return true;
			case "Edit":
				return true;
			default:
				return false;
			}
		},
		StatuState: function (sStatu) {
			switch (sStatu) {
			case "":
				return "Information";
			case "Delete":
				return "Error";
			case "Edit":
				return "Warning";
			case "New":
				return "Information";
			case "00": //Mevcut deği
			case "05": //Bekliyor
				return "Warning";
			case "02" || "03": //Reddedildi //İptal
				return "Error";
			case "01": //Onaylandı
				return "Success";
			default:
			}
			return sStatu ? "Success" : "Error";
		},

		formatAttribute: function (sValue, sType) {
			if (sType === "size") {
				return sap.ui.core.format.FileSizeFormat.getInstance({
					binaryFilesize: false,
					maxFractionDigits: 1,
					maxIntegerDigits: 3
				}).format(sValue);
			} else {
				return sValue;
			}
		},
		formatPeriod: function (sValue) {
			return sValue.substring(4) + "." + sValue.substring(0, 4);
		}
	};
});