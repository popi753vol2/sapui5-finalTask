sap.ui.define([
    "project1/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], (BaseController, JSONModel, MessageBox, MessageToast) => {
    "use strict";

    return BaseController.extend("project1.controller.Product", {
        onInit() {
            this.getOwnerComponent()
                .getRouter()
                .getRoute("RouteProduct")
                .attachPatternMatched(this.onProductMatched, this);

            this.getView().setModel(new JSONModel(), "odataV2Ui");
        },

        onProductMatched(oEvent) {
            const oView = this.getView();
            const oModel = oView.getModel("odataV2");
            const sProductID = oEvent.getParameter("arguments").ProductID;

            this.discardCurrentChanges();
            oView.unbindElement("odataV2");

            if (sProductID === "new") {
                const oContext = oModel.createEntry("/Products", {
                    properties: {
                        Name: "",
                        Description: "",
                        ReleaseDate: new Date(),
                        Rating: 0,
                        Price: 0
                    }
                });
                oView.setBindingContext(oContext, "odataV2");
                this.setUiState({
                    isNew: true,
                    isEditing: true
                });
                return;
            }

            const sPath = oView.getModel("odataV2").createKey("/Products", {
                ID: sProductID
            });
            oView.bindElement({
                path: sPath,
                model: "odataV2"
            });


            this.setUiState({
                isNew: false,
                isEditing: false,
                isSaving: false
            });
        },

        onCancelEdit() {
            if (this.getModel("odataV2Ui").getProperty("/isSaving")) {
                return;
            }

            this.discardCurrentChanges();
            this.setUiState({
                isNew: false,
                isEditing: false,
                isSaving: false
            });
            this.getOwnerComponent().getRouter().navTo("RouteMain");
        },

        onNavBack() {
            this.getOwnerComponent().getRouter().navTo("RouteMain");
            this.onCancelEdit();
        },

        onSaveProduct() {
            const oView = this.getView();
            const oContext = oView.getBindingContext("odataV2");
            const oModel = oView.getModel("odataV2");
            const oBundle = oView.getModel("i18n").getResourceBundle();

            if (!oContext || !String(oContext.getProperty("Name") || "").trim()) {
                MessageBox.error(oBundle.getText("productNameRequired"));
                return;
            }

            oView.getModel("odataV2Ui").setProperty("/isSaving", true);
            oModel.submitChanges({
                success: (oData) => {
                    const aBatchResponses = oData && oData.__batchResponses || [];
                    const bHasFailedResponse = aBatchResponses.some((oBatchResponse) => {
                        if (oBatchResponse.response && Number(oBatchResponse.response.statusCode) >= 400) {
                            return true;
                        }

                        return (oBatchResponse.__changeResponses || []).some((oResponse) =>
                            Number(oResponse.statusCode) >= 400
                        );
                    });

                    if (bHasFailedResponse) {
                        this.showSaveError(oBundle.getText("saveProductFailed"));
                        return;
                    }

                    MessageToast.show(oBundle.getText("productSaved"));
                    this.setUiState({
                        isNew: false,
                        isEditing: false,
                        isSaving: false
                    });
                    this.getOwnerComponent().getRouter().navTo("RouteMain");
                },
                error: (oError) => {
                    this.showSaveError(oError.message || oBundle.getText("saveProductFailed"));
                }
            });
        },

        setUiState(mState) {
            const oUiModel = this.getView().getModel("odataV2Ui");
            Object.keys(mState).forEach((sProperty) => {
                oUiModel.setProperty("/" + sProperty, mState[sProperty]);
            });
        },

        discardCurrentChanges() {
            const oView = this.getView();
            const oContext = oView.getBindingContext("odataV2");

            if (!oContext) {
                return;
            }

            const oModel = this.getModel("odataV2");
            if (this.getModel("odataV2Ui").getProperty("/isNew")) {
                oModel.deleteCreatedEntry(oContext);
                return;
            }

            oModel.resetChanges([oContext.getPath()]);
        },

        showSaveError(sMessage) {
            this.getView().getModel("odataV2Ui").setProperty("/isSaving", false);
            MessageBox.error(sMessage);
        }
    });
});
