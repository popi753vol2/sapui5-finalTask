sap.ui.define([
    "project1/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (BaseController, JSONModel, Filter, FilterOperator) => {
    "use strict";

    return BaseController.extend("project1.controller.Main", {

        onInit() {
            this.getView().setModel(new JSONModel({
                searchQuery: ""
            }), "odataV2Ui");
        },

        onFilterProducts() {
            const sQuery = this.getModel("odataV2Ui").getProperty("/searchQuery");

            clearTimeout(this._filterTimeout);
            this._filterTimeout = setTimeout(() => {
                const aFilters = sQuery
                    ? [new Filter("Name", FilterOperator.Contains, sQuery)]
                    : [];

                this.byId("productsList").getBinding("items").filter(aFilters);

            }, 250);
        },

        onProductPress(oEvent) {
            const oContext = oEvent.getParameter("listItem").getBindingContext("odataV2");
            this.getOwnerComponent().getRouter().navTo("RouteProduct", {
                ProductID: String(oContext.getProperty("ID"))
            });
        },

        onAddProduct() {
            this.getOwnerComponent().getRouter().navTo("RouteProduct", {
                ProductID: "new"
            });
        }
    });
});
