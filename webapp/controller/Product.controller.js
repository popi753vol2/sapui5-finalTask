sap.ui.define([
    "project1/controller/BaseController"
], (BaseController) => {
    "use strict";

    return BaseController.extend("project1.controller.Product", {
        onInit() {
            this.getOwnerComponent()
                .getRouter()
                .getRoute("RouteProduct")
                .attachPatternMatched(this.onProductMatched, this);
        },

        onProductMatched(oEvent) {
            const oView = this.getView();
            const sProductID = oEvent.getParameter("arguments").ProductID;

            const sPath = oView.getModel("odataV2").createKey("/Products", {
                ID: sProductID
            });
            oView.bindElement({
                path: sPath,
                model: "odataV2"
            });
        },

        onNavBack() {
            this.getOwnerComponent().getRouter().navTo("RouteMain");
        }

    });
});
